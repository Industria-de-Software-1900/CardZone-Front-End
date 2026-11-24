import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import type {
  GestorSesionHttp,
  TokensSesion,
} from "../../../core/http/FetchHttpClient";
import type { SesionAutenticada } from "../domain/entities/Login";
import type { SesionStorageRepository } from "../domain/repositories/SesionStorageRepository";

const CLAVE_SESION = "cardzone_sesion_activa";

// Almacenamiento protegido en memoria para Web (no accesible desde localStorage/sessionStorage)
let sesionEnMemoriaWeb: SesionAutenticada | null = null;

export class MultiplataformaSesionStorage
  implements SesionStorageRepository, GestorSesionHttp
{
  async guardar(sesion: SesionAutenticada): Promise<void> {
    if (Platform.OS === "web") {
      sesionEnMemoriaWeb = sesion;
      return;
    }
    await SecureStore.setItemAsync(CLAVE_SESION, JSON.stringify(sesion));
  }

  async obtener(): Promise<SesionAutenticada | null> {
    if (Platform.OS === "web") {
      return sesionEnMemoriaWeb;
    }
    const raw = await SecureStore.getItemAsync(CLAVE_SESION);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as SesionAutenticada;
    } catch {
      return null;
    }
  }

  async limpiar(): Promise<void> {
    if (Platform.OS === "web") {
      sesionEnMemoriaWeb = null;
      return;
    }
    await SecureStore.deleteItemAsync(CLAVE_SESION);
  }

  async obtenerTokens(): Promise<TokensSesion | null> {
    const sesion = await this.obtener();
    if (!sesion) return null;
    return { token: sesion.token, refreshToken: sesion.refreshToken };
  }

  async guardarTokens(tokens: TokensSesion): Promise<void> {
    const actual = await this.obtener();
    await this.guardar({
      ...actual,
      token: tokens.token,
      refreshToken: tokens.refreshToken ?? actual?.refreshToken,
    });
  }

  async limpiarSesion(): Promise<void> {
    await this.limpiar();
  }
}
