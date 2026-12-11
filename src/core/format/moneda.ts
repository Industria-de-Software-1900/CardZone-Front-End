/** "L. 1,250.00". */
export function formatearLempiras(monto: number): string {
  return `L. ${monto.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/** Precio de un anuncio; los anuncios solo Trade no tienen precio. */
export function formatearPrecio(precio: number | null): string {
  return precio === null ? "Solo trade" : formatearLempiras(precio);
}
