/**
 * Escala única de condición (HU-04.1). Los códigos son los del backend
 * (guia_condicion.codigo); el nivel va de 1 (mejor) a 5 (peor) y decide el color.
 */
export type TipoCondicion = "carta" | "videojuego";
export type NivelCondicion = 1 | 2 | 3 | 4 | 5;

export const CODIGOS_CONDICION: Record<TipoCondicion, readonly string[]> = {
  carta: ["NM", "LP", "MP", "HP", "DMG"],
  videojuego: ["SELLADO", "CIB", "SIN_MANUAL", "SOLO_MEDIO"],
};

/** Texto corto para la etiqueta (NM, LP… o un nombre legible en videojuegos). */
const TEXTO_CORTO: Record<string, string> = {
  SELLADO: "Sellado",
  CIB: "CIB",
  SIN_MANUAL: "Sin manual",
  SOLO_MEDIO: "Solo medio",
};

const normalizar = (codigo: string) => codigo.trim().toUpperCase();

export function nivelCondicion(codigo: string): NivelCondicion | null {
  const c = normalizar(codigo);
  for (const codigos of Object.values(CODIGOS_CONDICION)) {
    const i = codigos.indexOf(c);
    if (i >= 0) return (i + 1) as NivelCondicion;
  }
  return null;
}

export function textoCondicion(codigo: string): string {
  const c = normalizar(codigo);
  return TEXTO_CORTO[c] ?? (c || codigo);
}

/** Primera oración (o recorte en palabra) para la descripción corta del selector. */
export function descripcionCorta(texto: string, maximo = 90): string {
  const limpio = texto.trim().replace(/\s+/g, " ");
  const oracion = limpio.match(/^[^.!?]+[.!?]/)?.[0] ?? limpio;
  if (oracion.length <= maximo) return oracion;
  const corte = oracion.slice(0, maximo);
  return `${corte.slice(0, corte.lastIndexOf(" ") > 0 ? corte.lastIndexOf(" ") : maximo)}…`;
}
