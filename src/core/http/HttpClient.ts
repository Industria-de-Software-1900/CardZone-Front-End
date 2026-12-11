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
  /** Objeto que se serializa como JSON, o un FormData que se envía tal cual (multipart). */
  body?: unknown;
  headers?: Record<string, string>;
  /** Tiempo máximo de espera de esta petición; si se omite se usa el del cliente. */
  timeoutMs?: number;
}

export interface HttpResponse<T = unknown> {
  status: number;
  data: T | undefined;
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

/** Indica si el cuerpo es un FormData (multipart/form-data) que no se debe serializar. */
export function esCuerpoFormData(body: unknown): body is FormData {
  return typeof FormData !== "undefined" && body instanceof FormData;
}
