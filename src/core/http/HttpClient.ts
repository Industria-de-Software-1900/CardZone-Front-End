/**
 * Puerto HTTP. Los repositorios dependen de esta interfaz, no de fetch ni de axios,
 * así se pueden probar con un cliente falso y cambiar de librería sin tocar nada más.
 *
 * Contrato: una respuesta HTTP (aunque sea 4xx o 5xx) se devuelve con su status.
 * Solo se lanza NetworkError si no hubo respuesta (sin conexión, tiempo agotado).
 */
export interface HttpRequest {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  body?: unknown;
  headers?: Record<string, string>;
}

export interface HttpResponse<T = unknown> {
  status: number;
  data: T | undefined;
  headers?: Record<string, string>;
}

export interface HttpClient {
  send<T = unknown>(request: HttpRequest): Promise<HttpResponse<T>>;
}

export class NetworkError extends Error {
  constructor(message = "No hubo respuesta del servidor") {
    super(message);
    this.name = "NetworkError";
  }
}
