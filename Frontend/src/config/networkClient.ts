
import axios, { AxiosInstance, AxiosError, AxiosResponse } from 'axios';
import NetworkConfig, {
  RETRY_CONFIG,
  TIMEOUTS,
  CACHE_CONFIG,
  COMPRESSION,
  NetworkType,
  getFallbackUrls
} from './networkConfig';

class ResponseCache {
  private cache = new Map<string, { data: any; timestamp: number }>();
  
  get(key: string): any | null {
    const item = this.cache.get(key);
    if (!item) return null;
    
    const age = Date.now() - item.timestamp;
    if (age > CACHE_CONFIG.TTL) {
      this.cache.delete(key);
      return null;
    }
    
    return item.data;
  }
  
  set(key: string, data: any): void {
    if (this.cache.size >= CACHE_CONFIG.MAX_SIZE) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey) this.cache.delete(firstKey);
    }
    
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    });
  }
  
  clear(): void {
    this.cache.clear();
  }
  
  cleanup(): void {
    const now = Date.now();
    for (const [key, item] of this.cache.entries()) {
      if (now - item.timestamp > CACHE_CONFIG.TTL) {
        this.cache.delete(key);
      }
    }
  }
}

export class NetworkClient {
  private axiosInstance: AxiosInstance;
  private cache: ResponseCache;
  private currentUrlIndex: number = 0;
  private urlList: string[];
  
  constructor() {
    this.cache = new ResponseCache();
    this.urlList = getFallbackUrls();
    
    this.axiosInstance = axios.create({
      baseURL: this.urlList[0],
      timeout: TIMEOUTS.READ,
      headers: NetworkConfig.headers,
      // Prevenir SSRF por URLs absolutas (CVE-2025-27152)
      allowAbsoluteUrls: false,
    });
    
    this.setupInterceptors();
    
    setInterval(() => this.cache.cleanup(), 60000);
  }
  
  private setupInterceptors(): void {
    this.axiosInstance.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const config = error.config as any;
        
        if (!config.__retryCount) {
          config.__retryCount = 0;
        }
        
        const shouldRetry = 
          config.__retryCount < RETRY_CONFIG.MAX_ATTEMPTS &&
          (error.response?.status === undefined || 
           RETRY_CONFIG.RETRYABLE_STATUS_CODES.includes(error.response?.status as any));
        
        if (shouldRetry) {
          config.__retryCount++;
          
          const delay = Math.min(
            RETRY_CONFIG.INITIAL_DELAY * 
            Math.pow(RETRY_CONFIG.BACKOFF_MULTIPLIER, config.__retryCount - 1),
            RETRY_CONFIG.MAX_DELAY
          );
          
          if (__DEV__ || process.env.REACT_APP_ENV === 'development') {
            console.log(
              `[Network] Reintentando solicitud (${config.__retryCount}/${RETRY_CONFIG.MAX_ATTEMPTS}) ` +
              `en ${delay}ms`
            );
          }
          
          await new Promise(resolve => setTimeout(resolve, delay));
          
          if (!error.response || error.response.status >= 500) {
            this.tryNextUrl();
          }
          
          return this.axiosInstance.request(config);
        }
        
        return Promise.reject(error);
      }
    );
  }
  
  private tryNextUrl(): void {
    this.currentUrlIndex++;
    if (this.currentUrlIndex < this.urlList.length) {
      const nextUrl = this.urlList[this.currentUrlIndex];
      
      // Validar que la URL de fallback pertenece a un origen permitido
      try {
        const parsed = new URL(nextUrl);
        const trustedHosts = ['localhost', '10.0.2.2', '127.0.0.1'];
        const isPrivateIP = /^192\.168\.|^10\.|^172\.(1[6-9]|2\d|3[01])\./;
        const isTrusted = trustedHosts.includes(parsed.hostname) || 
                          isPrivateIP.test(parsed.hostname) ||
                          parsed.protocol === 'https:';
        if (!isTrusted) {
          console.warn(`[Network] URL de fallback no confiable descartada`);
          return;
        }
      } catch {
        return;
      }
      
      if (__DEV__ || process.env.REACT_APP_ENV === 'development') {
        console.log(`[Network] Intentando con URL alternativa`);
      }
      
      this.axiosInstance.defaults.baseURL = nextUrl;
    }
  }
  
  public resetUrl(): void {
    this.currentUrlIndex = 0;
    this.axiosInstance.defaults.baseURL = this.urlList[0];
    console.log(`[Network] URL resetea a: ${this.urlList[0]}`);
  }
  
  async get<T>(url: string, config?: any): Promise<T> {
    if (CACHE_CONFIG.ENABLED) {
      const cachedData = this.cache.get(url);
      if (cachedData) {
        console.log(`[Cache] HIT para ${url}`);
        return cachedData;
      }
    }
    
    console.log(`[Network] GET ${url}`);
    const response = await this.axiosInstance.get<T>(url, config);
    
    if (CACHE_CONFIG.ENABLED) {
      this.cache.set(url, response.data);
    }
    
    return response.data;
  }
  
  async post<T>(url: string, data?: any, config?: any): Promise<T> {
    console.log(`[Network] POST ${url}`);
    const response = await this.axiosInstance.post<T>(url, data, config);
    
    this.cache.clear();
    
    return response.data;
  }
  
  async put<T>(url: string, data?: any, config?: any): Promise<T> {
    console.log(`[Network] PUT ${url}`);
    const response = await this.axiosInstance.put<T>(url, data, config);
    
    this.cache.clear();
    
    return response.data;
  }
  
  async delete<T>(url: string, config?: any): Promise<T> {
    console.log(`[Network] DELETE ${url}`);
    const response = await this.axiosInstance.delete<T>(url, config);
    
    this.cache.clear();
    
    return response.data;
  }
  
  clearCache(): void {
    this.cache.clear();
    console.log('[Cache] Caché limpiado');
  }
  
  getCurrentUrl(): string {
    return this.axiosInstance.defaults.baseURL as string;
  }
  
  getAvailableUrls(): string[] {
    return this.urlList;
  }
  
  setUrl(url: string): void {
    if (this.urlList.includes(url)) {
      this.currentUrlIndex = this.urlList.indexOf(url);
      this.axiosInstance.defaults.baseURL = url;
      console.log(`[Network] URL cambiada a: ${url}`);
    }
  }
}

export const networkClient = new NetworkClient();

export default networkClient;
