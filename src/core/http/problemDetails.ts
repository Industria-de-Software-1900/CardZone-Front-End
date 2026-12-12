export interface ProblemDetails {
  detail?: unknown;
  title?: unknown;
  /** `ValidationProblemDetails`: `{ "Archivos[0]": ["frente.jpg: formato no permitido"] }`. */
  errors?: Record<string, unknown>;
}

/** El `detail` del backend suele ser genérico; el motivo real viene en `errors`. */
export function mensajeDelServidor(data: unknown): string | undefined {
  const problema = (
    typeof data === "object" && data !== null ? data : {}
  ) as ProblemDetails;
  for (const mensajes of Object.values(problema.errors ?? {})) {
    if (Array.isArray(mensajes)) {
      const primero = mensajes.find(
        (m): m is string => typeof m === "string" && m.length > 0,
      );
      if (primero) return primero;
    }
  }
  const detalle = problema.detail;
  return typeof detalle === "string" && detalle.length > 0
    ? detalle
    : undefined;
}
