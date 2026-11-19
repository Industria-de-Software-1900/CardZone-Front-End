import {
  HttpClient,
  HttpRequest,
  HttpResponse,
  NetworkError,
} from "./HttpClient";

type FetchFn = (input: string, init?: RequestInit) => Promise<Response>;

/** Adaptador de HttpClient sobre fetch (funciona igual en web y en Android). */
export class FetchHttpClient implements HttpClient {
  constructor(
    private readonly baseUrl: string,
    private readonly timeoutMs: number = 15000,
    private readonly fetchFn: FetchFn = (input, init) => fetch(input, init),
  ) {}

  async send<T = unknown>(request: HttpRequest): Promise<HttpResponse<T>> {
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
          ...request.headers,
        },
        body:
          request.body !== undefined ? JSON.stringify(request.body) : undefined,
        signal: controller.signal,
      });

      const texto = await respuesta.text();
      return { status: respuesta.status, data: interpretar<T>(texto) };
    } catch {
      throw new NetworkError();
    } finally {
      clearTimeout(temporizador);
    }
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
