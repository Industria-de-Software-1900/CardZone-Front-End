import type { Result } from "../../../../core/result/Result";
import type { NuevoPedido, PedidoCreado } from "../entities/Checkout";

export type CheckoutFallo =
  /** 409: otro comprador lo tomó o el anuncio cambió. */
  | { tipo: "no-disponible" | "sesion" | "red" | "servidor" }
  | { tipo: "rechazado"; mensaje: string };

export interface CheckoutRepository {
  crearPedido(nuevo: NuevoPedido): Promise<Result<PedidoCreado, CheckoutFallo>>;
}
