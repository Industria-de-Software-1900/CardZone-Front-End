import type { Result } from "../../../../core/result/Result";
import type { ArchivoComprobante, PagoPedido } from "../entities/PagoPedido";

export type PagoFallo =
  | { tipo: "sesion" | "red" | "servidor" | "no-encontrado" | "sin-permiso" }
  /** El backend rechazó el archivo o la acción (formato, plazo vencido, estado cambió). */
  | { tipo: "rechazado"; mensaje: string };

export interface PagosRepository {
  obtener(pedidoId: string): Promise<Result<PagoPedido, PagoFallo>>;
  subirComprobante(
    pedidoId: string,
    archivo: ArchivoComprobante,
  ): Promise<Result<PagoPedido, PagoFallo>>;
  confirmar(pedidoId: string): Promise<Result<PagoPedido, PagoFallo>>;
  rechazar(
    pedidoId: string,
    motivo: string | null,
  ): Promise<Result<PagoPedido, PagoFallo>>;
}
