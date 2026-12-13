import type { Result } from "../../../../core/result/Result";
import type {
  NuevoPedido,
  OfertaParaPago,
  PedidoCreado,
} from "../entities/Checkout";

export type CheckoutFallo =
  /** 409: otro comprador lo tomó o el anuncio cambió. */
  | { tipo: "no-disponible" | "sesion" | "red" | "servidor" }
  /** 409 PedidoExistente de una oferta: el pedido ya se creó antes. */
  | { tipo: "pedido-existente"; pedidoId: string }
  | { tipo: "rechazado"; mensaje: string };

export interface OfertaParaPagoRepository {
  obtener(
    ofertaId: string,
  ): Promise<Result<OfertaParaPago, "no-encontrada" | "red" | "servidor">>;
}

export interface CheckoutRepository {
  crearPedido(nuevo: NuevoPedido): Promise<Result<PedidoCreado, CheckoutFallo>>;
}
