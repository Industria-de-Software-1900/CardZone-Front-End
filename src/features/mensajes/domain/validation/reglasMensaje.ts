export const MAX_CARACTERES_MENSAJE = 1000;

/** Texto listo para enviar, o el mensaje de error si no se puede enviar. */
export function validarTextoMensaje(
  texto: string,
): { ok: true; texto: string } | { ok: false; mensaje: string } {
  const limpio = texto.trim();
  if (limpio === "") {
    return { ok: false, mensaje: "Escriba un mensaje." };
  }
  if (limpio.length > MAX_CARACTERES_MENSAJE) {
    return {
      ok: false,
      mensaje: `El mensaje no puede superar ${MAX_CARACTERES_MENSAJE} caracteres.`,
    };
  }
  return { ok: true, texto: limpio };
}
