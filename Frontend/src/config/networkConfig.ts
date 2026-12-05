
import { Platform } from 'react-native';

export enum NetworkType {
  WIFI = 'wifi',
  CELLULAR = 'cellular',
  UNKNOWN = 'unknown',
  NONE = 'none'
}

export const NETWORK_ENDPOINTS = {
  LOCAL_NETWORK: 'http://192.168.1.XX:5000',
  
  // Localhost para emulador de Android (10.0.2.2 es la forma de acceder a localhost desde Android)
  ANDROID_EMULATOR: 'http://10.0.2.2:5000',
  
  IOS_EMULATOR: 'http://localhost:5000',
  
  PHYSICAL_DEVICE: 'http://192.168.1.XX:5000',
  
  PRODUCTION: process.env.REACT_APP_PROD_API_URL || 'https://api.taskservice.prod',
} as const;

export const RETRY_CONFIG = {
  MAX_ATTEMPTS: 3,
  
  INITIAL_DELAY: 1000,
  
  BACKOFF_MULTIPLIER: 2,
  
  MAX_DELAY: 10000,
  
  RETRYABLE_STATUS_CODES: [408, 429, 500, 502, 503, 504]
} as const;

export const TIMEOUTS = {
  READ: 30000,
  
  WRITE: 60000,
  
  CONNECT: 10000,
  
  RESPONSE: 20000
} as const;

export const HEADERS = {
  'X-API-KEY': process.env.REACT_APP_API_KEY || '',
  
  'Content-Type': 'application/json',
  
  'Accept-Encoding': 'gzip, deflate',
  
  'Accept-Language': 'es-ES,es;q=0.9,en;q=0.8',
  
  'User-Agent': `TaskService-Mobile/${Platform.OS}`
} as const;

export const CACHE_CONFIG = {
  ENABLED: true,
  
  TTL: 5 * 60 * 1000,
  
  MAX_SIZE: 100,
  
  CACHEABLE_METHODS: ['GET']
} as const;

export const COMPRESSION = {
  ENABLED: true,
  
  MIN_SIZE: 1024
} as const;

export function getApiUrl(): string {
  const env = process.env.REACT_APP_ENV || 'development';
  const isProduction = env === 'production';
  
  if (isProduction) {
    return NETWORK_ENDPOINTS.PRODUCTION;
  }
  
  if (Platform.OS === 'android') {
    // Android emulador: 10.0.2.2 apunta a localhost de la máquina host
    return NETWORK_ENDPOINTS.ANDROID_EMULATOR;
  } else if (Platform.OS === 'ios') {
    return NETWORK_ENDPOINTS.IOS_EMULATOR;
  } else {
    return process.env.REACT_APP_API_URL || NETWORK_ENDPOINTS.LOCAL_NETWORK;
  }
}

export function getFallbackUrls(): string[] {
  if (Platform.OS === 'android') {
    return [
      NETWORK_ENDPOINTS.ANDROID_EMULATOR,
      NETWORK_ENDPOINTS.LOCAL_NETWORK,
      NETWORK_ENDPOINTS.PHYSICAL_DEVICE
    ];
  } else if (Platform.OS === 'ios') {
    return [
      NETWORK_ENDPOINTS.IOS_EMULATOR,
      NETWORK_ENDPOINTS.LOCAL_NETWORK,
      NETWORK_ENDPOINTS.PHYSICAL_DEVICE
    ];
  } else {
    return [
      process.env.REACT_APP_API_URL || NETWORK_ENDPOINTS.LOCAL_NETWORK
    ];
  }
}

export const NetworkConfig = {
  baseURL: getApiUrl(),
  
  fallbackURLs: getFallbackUrls(),
  
  headers: HEADERS,
  
  timeout: TIMEOUTS.READ,
  
  retryConfig: RETRY_CONFIG,
  
  cacheConfig: CACHE_CONFIG,
  
  compression: COMPRESSION,
  
  platform: Platform.OS,
  platformVersion: Platform.OS === 'android' ? (Platform.Version as number) : undefined
};

export default NetworkConfig;
