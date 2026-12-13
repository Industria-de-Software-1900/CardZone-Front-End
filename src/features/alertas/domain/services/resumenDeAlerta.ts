import type { AlertaBusqueda } from "../entities/Alerta";

/** Texto corto con los criterios de la alerta, p. ej. «Charizard · NM, LP · Tegucigalpa · Hasta L 500.00». */
export function resumenDeAlerta(
  alerta: AlertaBusqueda,
  nombreCategoria: string | undefined,
  formatearMonto: (monto: number) => string,
): string {
  const partes: string[] = [];
  if (alerta.texto) partes.push(`«${alerta.texto}»`);
  if (alerta.categoria) partes.push(nombreCategoria ?? alerta.categoria);
  if (alerta.condicion.length > 0) partes.push(alerta.condicion.join(", "));
  if (alerta.ciudad) partes.push(alerta.ciudad);
  if (alerta.precioMaximo !== null) {
    partes.push(`Hasta ${formatearMonto(alerta.precioMaximo)}`);
  }
  return partes.length > 0 ? partes.join(" · ") : "Todos los anuncios";
}
