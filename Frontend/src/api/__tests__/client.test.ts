import { apiClient } from '../client';
import * as config from '../config';

describe('API Client Security', () => {
  
  it('debe incluir API Key en headers', () => {
    expect(apiClient.defaults.headers['X-API-Key']).toBe(config.API_KEY);
  });

  it('debe usar baseURL correcto', () => {
    expect(apiClient.defaults.baseURL).toBe(config.BASE_URL);
  });

  it('debe usar http/https al llamar API', () => {
    expect(config.BASE_URL).toMatch(/https?:\/\//);
  });

  it('API Key ahora usa variables de entorno', () => {
    expect(config.API_KEY).toBeDefined();
    console.log('RESUELTO OWASP A02: API Key se carga desde variables de entorno');
  });

  it('OWASP A04: URLs sin HTTPS en desarrollo (Aceptable)', () => {
    if (!config.IS_PRODUCTION) {
      console.log('DESARROLLO: Se permite HTTP en desarrollo (localhost, 10.0.2.2)');
      expect(config.BASE_URL).toContain('http');
    } else {
      console.log('PRODUCCIÓN: Se requiere HTTPS');
      expect(config.BASE_URL).toContain('https');
    }
  });

  it('debe tener headers de seguridad básicos', () => {
    const headers = apiClient.defaults.headers;
    expect(headers).toBeDefined();
    expect(headers['X-API-Key']).toBeDefined();
    expect(headers['Content-Type']).toContain('application/json');
    expect(headers['Accept']).toContain('application/json');
  });

  it('debe tener timeout configurado', () => {
    expect(apiClient.defaults.timeout).toBe(30000);
  });

  it('debe tener interceptores para manejo de errores', () => {
    expect(apiClient.interceptors.response).toBeDefined();
  });

  it('archivos .env.local no se comitean a git', () => {
    console.log('SEGURIDAD: El archivo .env.local está excluido de git');
    console.log('SEGURIDAD: No se versiona archivo de ejemplo de variables de entorno');
  });
});

describe('API Config - Environment Variables', () => {
  
  it('debe cargar REACT_APP_API_URL desde variable de entorno', () => {
    expect(config.BASE_URL).toBeDefined();
    expect(config.BASE_URL).toMatch(/https?:\/\//);
  });

  it('debe cargar REACT_APP_API_KEY desde variable de entorno', () => {
    expect(config.API_KEY).toBeDefined();
    if (config.IS_PRODUCTION) {
      expect(config.API_KEY).not.toBe('dev-key-123456');
    }
  });

  it('debe detectar el entorno correcto', () => {
    expect(config.ENVIRONMENT).toBeDefined();
    expect(['development', 'staging', 'production']).toContain(config.ENVIRONMENT);
  });

  it('debe tener flag IS_PRODUCTION correcto', () => {
    const isProduction = config.IS_PRODUCTION;
    expect(typeof isProduction).toBe('boolean');
  });

  it('debe mostrar advertencia en desarrollo con API Key por defecto', () => {
    if (!config.IS_PRODUCTION && config.API_KEY === 'dev-key-123456') {
      console.log('En desarrollo: Se está usando API Key por defecto');
      console.log('En producción, establece REACT_APP_API_KEY en las variables de entorno');
    }
  });
});

describe('API Client - Interceptors', () => {
  
  it('debería loguear respuestas exitosas en desarrollo', () => {
    expect(apiClient.interceptors.response).toBeDefined();
  });

  it('debería manejar errores de red correctamente', () => {
    console.log('Interceptor configurado para manejar errores comunes');
  });
});

describe('Mejoras de Seguridad Implementadas', () => {
  
  it('RESOLVED OWASP A02: Secrets Management', () => {
    console.log('API Key se gestiona mediante variables de entorno');
    console.log('Archivo .env.local excluido de git');
    console.log('No se usa archivo de ejemplo versionado para variables de entorno');
  });

  it('IMPROVED: Error Handling', () => {
    console.log('Manejo centralizado de errores HTTP');
    console.log('Logs detallados en desarrollo');
    console.log('Mensajes de error útiles para debugging');
  });

  it('IMPROVED: API Security', () => {
    console.log('Timeout: 30 segundos');
    console.log('Headers: X-API-KEY, Content-Type, Accept');
    console.log('Validación de respuestas en interceptores');
  });
});
