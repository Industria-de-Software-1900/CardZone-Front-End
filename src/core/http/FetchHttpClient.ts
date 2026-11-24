import {
  HttpClient,
  HttpRequest,
  HttpResponse,
  NetworkError,
} from "./HttpClient";

type FetchFn = (input: string, init?: RequestInit) => Promise<Response>;

export interface TokensSesion {
  token: string;
  refreshToken?: string;
}

export interface GestorSesionHttp {
  obtenerTokens(): Promise<TokensSesion | null>;
  guardarTokens(tokens: TokensSesion): Promise<void>;
  limpiarSesion(): Promise<void>;
}

const RUTAS_PUBLICAS_AUTH = new Set([
  "/api/v1/auth/login",
  "/api/v1/auth/registro",
  "/api/v1/auth/refresh",
]);

/** Adaptador de HttpClient sobre fetch (funciona igual en web y en Android). */
export class FetchHttpClient implements HttpClient {
  private refreshEnCurso: Promise<string | null> | null = null;

  constructor(
    private readonly baseUrl: string,
    private readonly timeoutMs: number = 15000,
    private readonly fetchFn: FetchFn = (input, init) => fetch(input, init),
    private readonly gestorSesion?: GestorSesionHttp,
    private readonly refreshPath: string = "/api/v1/auth/refresh",
  ) {}

  async send<T = unknown>(request: HttpRequest): Promise<HttpResponse<T>> {
    const esPublica = RUTAS_PUBLICAS_AUTH.has(request.path);
    const headersAuth: Record<string, string> = {};

    if (this.gestorSesion && !esPublica && !request.headers?.Authorization) {
      const tokens = await this.gestorSesion.obtenerTokens();
      if (tokens?.token) {
        headersAuth.Authorization = `Bearer ${tokens.token}`;
      }
    }

    const primeraRespuesta = await this.ejecutarFetch<T>(request, headersAuth);

    if (primeraRespuesta.status === 401 && this.gestorSesion && !esPublica) {
      const nuevoToken = await this.renovarToken();
      if (nuevoToken) {
        return this.ejecutarFetch<T>(request, {
          Authorization: `Bearer ${nuevoToken}`,
        });
      }
    }

    return primeraRespuesta;
  }

  private async ejecutarFetch<T>(
    request: HttpRequest,
    extraHeaders: Record<string, string>,
  ): Promise<HttpResponse<T>> {
    const controller = new AbortController();
    const temporizador = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const respuesta = await this.fetchFn(`${this.baseUrl}${request.path}`, {
        method: request.method,
        headers: {
          Accept: "application/json",
          ...(request.body !== undefined
            ? { "Content-Type": "application/json" }
            : {}),
          ...extraHeaders,
          ...request.headers,
        },
        body:
          request.body !== undefined ? JSON.stringify(request.body) : undefined,
        signal: controller.signal,
      });

      const headersRespuesta: Record<string, string> = {};
      respuesta.headers?.forEach?.((valor, clave) => {
        headersRespuesta[clave.toLowerCase()] = valor;
      });

      const texto = await respuesta.text();
      return {
        status: respuesta.status,
        data: interpretar<T>(texto),
        headers: headersRespuesta,
      };
    } catch {
      throw new NetworkError();
    } finally {
      clearTimeout(temporizador);
    }
  }

  private async renovarToken(): Promise<string | null> {
    if (!this.gestorSesion) return null;
    if (this.refreshEnCurso) return this.refreshEnCurso;

    this.refreshEnCurso = (async () => {
      try {
        const tokens = await this.gestorSesion!.obtenerTokens();
        if (!tokens?.refreshToken) {
          await this.gestorSesion!.limpiarSesion();
          return null;
        }

        const resp = await this.ejecutarFetch<Record<string, unknown>>(
          {
            method: "POST",
            path: this.refreshPath,
            body: { refreshToken: tokens.refreshToken },
          },
          {},
        );

        if (resp.status >= 200 && resp.status < 300 && resp.data) {
          const payload =
            resp.data.data && typeof resp.data.data === "object"
              ? (resp.data.data as Record<string, unknown>)
              : resp.data;

          const nuevoToken =
            typeof payload.token === "string"
              ? payload.token
              : typeof payload.accessToken === "string"
                ? payload.accessToken
                : null;

          const nuevoRefresh =
            typeof payload.refreshToken === "string"
              ? payload.refreshToken
              : tokens.refreshToken;

          if (nuevoToken) {
            await this.gestorSesion!.guardarTokens({
              token: nuevoToken,
              refreshToken: nuevoRefresh,
            });
            return nuevoToken;
          }
        }

        await this.gestorSesion!.limpiarSesion();
        return null;
      } catch {
        return null;
      } finally {
        this.refreshEnCurso = null;
      }
    })();

    return this.refreshEnCurso;
  }
}

function interpretar<T>(texto: string): T | undefined {
  if (!texto) return undefined;
  try {
    return JSON.parse(texto) as T;
  } catch {
    return undefined;
  }
}
