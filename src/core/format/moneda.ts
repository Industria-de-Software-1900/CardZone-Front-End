const MAX_ENTEROS = 10;
const MAX_DECIMALES = 2;

/**
 * Convierte lo que escribe la persona ("3500", "3,500.50", "L 3500.00") en un monto.
 * Devuelve `null` si no es un monto válido: hasta 10 enteros y 2 decimales, sin signo.
 */
export function parsearMonto(texto: string): number | null {
  const limpio = texto
    .trim()
    .replace(/^L\.?\s*/i, "")
    .replace(/[,\s]/g, "");
  const patron = new RegExp(
    `^\\d{1,${MAX_ENTEROS}}(\\.\\d{1,${MAX_DECIMALES}})?$`,
  );
  return patron.test(limpio) ? Number(limpio) : null;
}

/** Formato de lempiras de la app: `L 1,250.00` (sin `Intl`, igual en web y Android). */
export function formatearLempiras(monto: number): string {
  const [enteros, decimales] = monto.toFixed(MAX_DECIMALES).split(".");
  const conMiles = enteros.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `L ${conMiles}.${decimales}`;
}

/** Precio de un anuncio; los anuncios solo Trade no tienen precio. */
export function formatearPrecio(precio: number | null): string {
  return precio === null ? "Solo trade" : formatearLempiras(precio);
}
