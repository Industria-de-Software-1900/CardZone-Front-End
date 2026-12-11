/** Mismo límite que `BuscarPublicacionesQueryValidator` del backend. */
export const MAX_TEXTO_BUSQUEDA = 100;

/** Quita espacios sobrantes: `"  poke   mon "` → `"poke mon"`. */
export function normalizarTexto(texto: string): string {
  return texto.trim().replace(/\s+/g, " ");
}

/** Devuelve el mensaje de error si el texto no se puede buscar, o `undefined` si es válido. */
export function validarTextoBusqueda(texto: string): string | undefined {
  return texto.length > MAX_TEXTO_BUSQUEDA
    ? `El texto de búsqueda no puede exceder los ${MAX_TEXTO_BUSQUEDA} caracteres`
    : undefined;
}
