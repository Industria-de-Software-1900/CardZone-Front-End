/**
 * Resultado explícito de una operación que puede fallar de formas esperadas
 * (validación, conflicto, sin red). Evita usar excepciones para el flujo normal
 * y obliga a quien llama a manejar el error.
 */
export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };

export const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });
export const fail = <E>(error: E): Result<never, E> => ({ ok: false, error });
