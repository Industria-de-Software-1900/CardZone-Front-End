import { HttpClient, NetworkError } from "../../../core/http/HttpClient";
import { mensajeDelServidor } from "../../../core/http/problemDetails";
import { fail, ok, type Result } from "../../../core/result/Result";
import {
  esMetodoPago,
  type NuevoPedido,
  type PedidoCreado,
} from "../domain/entities/Checkout";
import type {
  CheckoutFallo,
  CheckoutRepository,
} from "../domain/repositories/CheckoutRepository";

/**
 * Contrato supuesto de [BE] HU-05.1 (aún no está en el backend):
 * POST /api/v1/pedidos → 201 { id, metodoPago, estado, total }.
 */
export const RUTA_CREAR_PEDIDO = "/api/v1/pedidos";

export class HttpCheckoutRepository implements CheckoutRepository {
  constructor(private readonly http: HttpClient) {}

  async crearPedido(
    nuevo: NuevoPedido,
  ): Promise<Result<PedidoCreado, CheckoutFallo>> {
    try {
      const { status, data } = await this.http.send<Record<string, unknown>>({
        method: "POST",
        path: RUTA_CREAR_PEDIDO,
        body: nuevo,
      });
      if (status === 200 || status === 201) {
        const id = data?.id ?? data?.pedidoId;
        if (typeof id !== "string" || !id) return fail({ tipo: "servidor" });
        return ok({
          id,
          metodoPago: esMetodoPago(data?.metodoPago)
            ? data.metodoPago
            : nuevo.metodoPago,
        });
      }
      if (status === 409) return fail({ tipo: "no-disponible" });
      if (status === 401) return fail({ tipo: "sesion" });
      if ([400, 403, 422].includes(status)) {
        return fail({
          tipo: "rechazado",
          mensaje: mensajeDelServidor(data) ?? "No se pudo crear el pedido.",
        });
      }
      return fail({ tipo: "servidor" });
    } catch (error) {
      return fail({ tipo: error instanceof NetworkError ? "red" : "servidor" });
    }
  }
}
