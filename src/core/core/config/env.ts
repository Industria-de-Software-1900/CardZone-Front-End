import { Platform } from 'react-native';

// Expo reemplaza process.env.EXPO_PUBLIC_* al empaquetar. Se declara aquí para no depender de @types/node.
declare const process: { env: Record<string, string | undefined> };

/**
 * URL base de la API. Se define con la variable EXPO_PUBLIC_API_URL
 * (por ejemplo en un archivo .env). Si no existe, se usa un valor de desarrollo:
 *   - El emulador de Android no ve «localhost» de tu PC: usa 10.0.2.2.
 *   - En web y en iOS se usa localhost.
 * Ajusta el puerto al de tu API.
 */
const PUERTO_DESARROLLO = 5000;

export const API_BASE_URL: string =
  process.env.EXPO_PUBLIC_API_URL ??
  (Platform.OS === 'android'
    ? `http://10.0.2.2:${PUERTO_DESARROLLO}`
    : `http://localhost:${PUERTO_DESARROLLO}`);
