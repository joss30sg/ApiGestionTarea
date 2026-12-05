import { Platform } from 'react-native';

export const BASE_URL =
  process.env.REACT_APP_API_URL ||
  (Platform.OS === 'android'
    ? 'http://10.0.2.2:5000/api'
    : 'http://localhost:5000/api');

export const API_KEY = process.env.REACT_APP_API_KEY || '';

export const ENVIRONMENT = process.env.REACT_APP_ENV || 'development';

export const IS_PRODUCTION = ENVIRONMENT === 'production';

if (!API_KEY) {
  console.warn(
    '[Config] API_KEY no configurada. Establece REACT_APP_API_KEY en variables de entorno.'
  );
}