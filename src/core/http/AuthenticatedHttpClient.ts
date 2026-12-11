import {
  esCuerpoFormData,
  type HttpClient,
  type HttpRequest,
  type HttpResponse,
} from "./HttpClient";
import type { TokenStorage } from "../storage/TokenStorage";

export interface AuthenticatedHttpClientOptions {
  innerClient: HttpClient;
  tokenStorage: TokenStorage;
  onSessionExpired?: () => void;
  onTokenRefreshed?: (newAccessToken: string) => void;
  refreshPath?: string;
}

/**
 * Cliente HTTP decorador (DelegatingHandler) que:
 * 1. Adjunta automáticamente el token Bearer a cada petición protegida.
 * 2. Garantiza 'Content-Type: application/json' en peticiones POST/con body.
 * 3. Al recibir 401, renueva el token usando POST /api/v1/auth/refresh.
 * 4. Protege la rotación estricta de refresh token contra concurrencia (Semaphore/Mutex):
 *    si múltiples peticiones fallan con 401 simultáneamente, solo una llama a /refresh
 *    y las demás esperan y reintentan con el nuevo token, evitando revocación por reuso.
 * 5. Si /refresh falla con 401, limpia almacenamiento y notifica expiración de sesión.
 */
export class AuthenticatedHttpClient implements HttpClient {
  private readonly innerClient: HttpClient;
  private readonly tokenStorage: TokenStorage;
  private readonly onSessionExpired?: () => void;
  private readonly onTokenRefreshed?: (newAccessToken: string) => void;
  private readonly refreshPath: string;

  // Semáforo / Mutex para renovación atómica de token
  private refreshPromise: Promise<string | null> | null = null;

  constructor(options: AuthenticatedHttpClientOptions) {
    this.innerClient = options.innerClient;
    this.tokenStorage = options.tokenStorage;
    this.onSessionExpired = options.onSessionExpired;
    this.onTokenRefreshed = options.onTokenRefreshed;
    this.refreshPath = options.refreshPath ?? "/api/v1/auth/refresh";
  }

  async send<T = unknown>(request: HttpRequest): Promise<HttpResponse<T>> {
    // Las rutas de auth iniciales no llevan Bearer ni interceptor 401
    const esRutaAuthExcluida =
      request.path.includes("/api/v1/auth/login") ||
      request.path.includes("/api/v1/auth/refresh") ||
      request.path.includes("/api/v1/auth/registro");

    const requestPreparada = await this.prepararCabeceras(
      request,
      !esRutaAuthExcluida,
    );

    const respuesta = await this.innerClient.send<T>(requestPreparada);

    if (respuesta.status === 401 && !esRutaAuthExcluida) {
      // Intentar renovar el token protegiendo la concurrencia con el semáforo
      const nuevoAccessToken = await this.renovarTokenConSemaforo();

      if (nuevoAccessToken) {
        // Reintentar la petición original con el nuevo token
        const requestReintento: HttpRequest = {
          ...requestPreparada,
          headers: {
            ...requestPreparada.headers,
            Authorization: `Bearer ${nuevoAccessToken}`,
          },
        };
        return await this.innerClient.send<T>(requestReintento);
      }
    }

    return respuesta;
  }

  private async prepararCabeceras(
    request: HttpRequest,
    incluirAuth: boolean,
  ): Promise<HttpRequest> {
    const headers: Record<string, string> = {
      ...(request.headers ?? {}),
    };

    // Obligatorio en la API del backend para evitar 415 Unsupported Media Type.
    // En multipart no se fija: fetch agrega el Content-Type con su boundary.
    if (
      !esCuerpoFormData(request.body) &&
      (request.body !== undefined || request.method === "POST")
    ) {
      if (!headers["Content-Type"]) {
        headers["Content-Type"] = "application/json";
      }
    }

    if (incluirAuth && !headers["Authorization"]) {
      const token = await this.tokenStorage.obtenerAccessToken();
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }
    }

    return {
      ...request,
      headers,
    };
  }

  /**
   * Implementación de SemaphoreSlim(1, 1) en JavaScript mediante promesa compartida.
   * Si 3 peticiones reciben 401 al mismo tiempo, solo la primera invoca al endpoint /refresh.
   * Las demás esperan a que esa misma promesa resuelva y consumen el token renovado.
   */
  private async renovarTokenConSemaforo(): Promise<string | null> {
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    this.refreshPromise = (async () => {
      try {
        const refreshTokenActual =
          await this.tokenStorage.obtenerRefreshToken();

        if (!refreshTokenActual) {
          await this.tokenStorage.eliminarTokens();
          this.onSessionExpired?.();
          return null;
        }

        const respuesta = await this.innerClient.send<{
          accessToken: string;
          refreshToken: string;
        }>({
          method: "POST",
          path: this.refreshPath,
          body: { refreshToken: refreshTokenActual },
          headers: { "Content-Type": "application/json" },
        });

        if (
          respuesta.status >= 200 &&
          respuesta.status < 300 &&
          respuesta.data?.accessToken
        ) {
          const { accessToken, refreshToken: nuevoRefreshToken } =
            respuesta.data;
          await this.tokenStorage.guardarTokens(accessToken, nuevoRefreshToken);
          this.onTokenRefreshed?.(accessToken);
          return accessToken;
        }

        // Si el refresh token no existe, expiró (> 7 días) o fue revocado:
        await this.tokenStorage.eliminarTokens();
        this.onSessionExpired?.();
        return null;
      } catch {
        await this.tokenStorage.eliminarTokens();
        this.onSessionExpired?.();
        return null;
      } finally {
        this.refreshPromise = null;
      }
    })();

    return this.refreshPromise;
  }
}
