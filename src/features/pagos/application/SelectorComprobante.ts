import type { Result } from "../../../core/result/Result";
import type { ArchivoComprobante } from "../domain/entities/PagoPedido";

export type SelectorFallo = "sin-permiso" | "no-disponible";
export type Seleccion = Promise<
  Result<ArchivoComprobante | null, SelectorFallo>
>;

/** Puerto para elegir el comprobante; `null` si el usuario cancela. */
export interface SelectorComprobante {
  readonly puedeTomarFoto: boolean;
  tomarFoto(): Seleccion;
  elegirImagen(): Seleccion;
  elegirPdf(): Seleccion;
}
