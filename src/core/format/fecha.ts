const MESES = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

/** Honduras no usa horario de verano: siempre UTC-6. */
const DESFASE_HONDURAS_MS = -6 * 60 * 60 * 1000;

/**
 * Fecha de la app: `11 dic 2026`, en la hora de Honduras (America/Tegucigalpa).
 * Sin `Intl`, igual en web y Android. Devuelve texto vacío si no es una fecha válida.
 */
export function formatearFecha(iso: string): string {
  const instante = Date.parse(iso);
  if (Number.isNaN(instante)) return "";
  const local = new Date(instante + DESFASE_HONDURAS_MS);
  return `${local.getUTCDate()} ${MESES[local.getUTCMonth()]} ${local.getUTCFullYear()}`;
}
