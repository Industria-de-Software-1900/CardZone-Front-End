import { Platform } from "react-native";
import Constants from "expo-constants";

// Expo reemplaza process.env.EXPO_PUBLIC_* al empaquetar. Se declara aquí para no depender de @types/node.
declare const process: { env: Record<string, string | undefined> };

/**
 * Puerto por defecto en el que escucha el Backend .NET (definido en launchSettings.json).
 */
const PUERTO_DESARROLLO = 5075;

/**
 * Resuelve la URL base de la API de manera segura y adaptativa:
 * - En Web: http://localhost:5075
 * - En Dispositivo Móvil Físico con Expo Go: Detecta la IP LAN de la PC anfitriona (ej. http://192.168.1.3:5075)
 * - En Emulador Android: http://10.0.2.2:5075
 * - Si EXPO_PUBLIC_API_URL está definida en .env con una dirección remota o IP, tiene prioridad.
 */
export function resolverApiBaseUrl(): string {
  const envUrl = process.env.EXPO_PUBLIC_API_URL;

  // En la Web siempre se utiliza localhost directamente
  if (Platform.OS === "web") {
    return envUrl ?? `http://localhost:${PUERTO_DESARROLLO}`;
  }

  // Si se especificó una IP explícita o URL remota (no localhost) en .env, se respeta
  if (
    envUrl &&
    !envUrl.includes("localhost") &&
    !envUrl.includes("127.0.0.1")
  ) {
    return envUrl;
  }

  // En móvil con Expo Go: extraer IP de la máquina de desarrollo
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const ip = hostUri.split(":")[0];
    if (ip) {
      return `http://${ip}:${PUERTO_DESARROLLO}`;
    }
  }

  // Fallback si corre en emulador Android clásico sin hostUri
  if (Platform.OS === "android") {
    return `http://10.0.2.2:${PUERTO_DESARROLLO}`;
  }

  return `http://localhost:${PUERTO_DESARROLLO}`;
}

export const API_BASE_URL: string = resolverApiBaseUrl();
