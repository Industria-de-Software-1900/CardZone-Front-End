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
 * POST /api/v1/pedidos → 201 { id, metodoPago, estado, total } (HU-05.1).
 * Con `ofertaId`: POST /api/v1/ofertas/{id}/pedido, cuerpo sin publicacionId (HU-07.2).
 */
export const RUTA_CREAR_PEDIDO = "/api/v1/pedidos";
/** HU-07.2: pagar una oferta aceptada crea el pedido con el monto acordado. */
export const rutaPedidoDeOferta = (ofertaId: string) =>
  `/api/v1/ofertas/${encodeURIComponent(ofertaId)}/pedido`;

export class HttpCheckoutRepository implements CheckoutRepository {
  constructor(private readonly http: HttpClient) {}

  async crearPedido(
    nuevo: NuevoPedido,
  ): Promise<Result<PedidoCreado, CheckoutFallo>> {
    try {
      const { ofertaId, publicacionId, ...opciones } = nuevo;
      const { status, data } = await this.http.send<Record<string, unknown>>({
        method: "POST",
        path: ofertaId ? rutaPedidoDeOferta(ofertaId) : RUTA_CREAR_PEDIDO,
        body: ofertaId ? opciones : { publicacionId, ...opciones },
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
      if (status === 409) {
        if (ofertaId) return conflictoDeOferta(data);
        return fail({ tipo: "no-disponible" });
      }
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

/** 409 al pagar una oferta: `code` y, si ya hay pedido, su `pedidoId`. */
function conflictoDeOferta(data: unknown): Result<never, CheckoutFallo> {
  const o = typeof data === "object" && data !== null ? data : null;
  const campo = (nombre: string): unknown =>
    o ? Object.entries(o).find(([k]) => k === nombre)?.[1] : undefined;
  const pedidoId = campo("pedidoId");
  if (campo("code") === "PedidoExistente" && typeof pedidoId === "string") {
    return fail({ tipo: "pedido-existente", pedidoId });
  }
  return fail({
    tipo: "rechazado",
    mensaje:
      mensajeDelServidor(data) ??
      "La oferta cambió. Vuelva al chat y revise su estado.",
  });
}
