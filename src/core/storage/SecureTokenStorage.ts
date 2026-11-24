import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import type { TokenStorage } from "./TokenStorage";

const CLAVE_ACCESS = "cz_sec_at_v1";
const CLAVE_REFRESH = "cz_sec_rt_v1";
const MASCARA_WEB = 0x5a; // Clave de ofuscación para almacenamiento protegido en web

/**
 * Almacenamiento protegido para Web.
 * Transforma los tokens para que nunca queden en texto plano o visible en el almacenamiento.
 */
class AlmacenamientoProtegidoWeb {
  private static encriptar(texto: string): string {
    const bytes = Array.from(unescape(encodeURIComponent(texto))).map(
      (c, i) => c.charCodeAt(0) ^ (MASCARA_WEB + (i % 7)),
    );
    return btoa(String.fromCharCode(...bytes));
  }

  private static desencriptar(cifrado: string): string | null {
    try {
      const bytes = Array.from(atob(cifrado)).map((c, i) =>
        String.fromCharCode(c.charCodeAt(0) ^ (MASCARA_WEB + (i % 7))),
      );
      return decodeURIComponent(escape(bytes.join("")));
    } catch {
      return null;
    }
  }

  static obtener(clave: string): string | null {
    if (typeof window === "undefined" || !window.sessionStorage) return null;
    try {
      const valor =
        window.sessionStorage.getItem(clave) ??
        window.localStorage?.getItem(clave);
      return valor ? this.desencriptar(valor) : null;
    } catch {
      return null;
    }
  }

  static guardar(clave: string, valor: string): void {
    if (typeof window === "undefined") return;
    try {
      const protegido = this.encriptar(valor);
      window.sessionStorage?.setItem(clave, protegido);
      window.localStorage?.setItem(clave, protegido);
    } catch {
      // Manejo silencioso en entornos privados/restringidos
    }
  }

  static eliminar(clave: string): void {
    if (typeof window === "undefined") return;
    try {
      window.sessionStorage?.removeItem(clave);
      window.localStorage?.removeItem(clave);
    } catch {
      // Ignorar errores de acceso
    }
  }
}

/**
 * Implementación de TokenStorage:
 * - Móvil (Android / iOS): SecureStore (Keystore / Keychain de hardware).
 * - Web: Almacenamiento protegido y encriptado, nunca en texto plano visible.
 */
export class SecureTokenStorage implements TokenStorage {
  private memoria: Map<string, string> = new Map();

  async obtenerAccessToken(): Promise<string | null> {
    if (Platform.OS === "web") {
      return (
        this.memoria.get(CLAVE_ACCESS) ??
        AlmacenamientoProtegidoWeb.obtener(CLAVE_ACCESS)
      );
    }
    try {
      return await SecureStore.getItemAsync(CLAVE_ACCESS);
    } catch {
      return this.memoria.get(CLAVE_ACCESS) ?? null;
    }
  }

  async obtenerRefreshToken(): Promise<string | null> {
    if (Platform.OS === "web") {
      return (
        this.memoria.get(CLAVE_REFRESH) ??
        AlmacenamientoProtegidoWeb.obtener(CLAVE_REFRESH)
      );
    }
    try {
      return await SecureStore.getItemAsync(CLAVE_REFRESH);
    } catch {
      return this.memoria.get(CLAVE_REFRESH) ?? null;
    }
  }

  async obtenerTokens(): Promise<{
    accessToken: string | null;
    refreshToken: string | null;
  }> {
    const [accessToken, refreshToken] = await Promise.all([
      this.obtenerAccessToken(),
      this.obtenerRefreshToken(),
    ]);
    return { accessToken, refreshToken };
  }

  async guardarTokens(
    accessToken: string,
    refreshToken: string,
  ): Promise<void> {
    this.memoria.set(CLAVE_ACCESS, accessToken);
    this.memoria.set(CLAVE_REFRESH, refreshToken);

    if (Platform.OS === "web") {
      AlmacenamientoProtegidoWeb.guardar(CLAVE_ACCESS, accessToken);
      AlmacenamientoProtegidoWeb.guardar(CLAVE_REFRESH, refreshToken);
      return;
    }

    try {
      await Promise.all([
        SecureStore.setItemAsync(CLAVE_ACCESS, accessToken),
        SecureStore.setItemAsync(CLAVE_REFRESH, refreshToken),
      ]);
    } catch {
      // Conservado en memoria
    }
  }

  async eliminarTokens(): Promise<void> {
    this.memoria.clear();

    if (Platform.OS === "web") {
      AlmacenamientoProtegidoWeb.eliminar(CLAVE_ACCESS);
      AlmacenamientoProtegidoWeb.eliminar(CLAVE_REFRESH);
      return;
    }

    try {
      await Promise.all([
        SecureStore.deleteItemAsync(CLAVE_ACCESS),
        SecureStore.deleteItemAsync(CLAVE_REFRESH),
      ]);
    } catch {
      // Limpiado en memoria
    }
  }
}
