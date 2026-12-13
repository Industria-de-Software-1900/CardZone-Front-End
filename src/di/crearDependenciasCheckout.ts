import type { HttpClient } from "../core/http/HttpClient";
import type { ObtenerDetallePublicacion } from "../features/catalog/application/ConsultasPublicaciones";
import { HttpOfertasRepository } from "../features/ofertas/infrastructure/HttpOfertasRepository";
import { fail, ok, type Result } from "../core/result/Result";
import type { OfertaParaPago } from "../features/checkout/domain/entities/Checkout";
import type { OfertaParaPagoRepository } from "../features/checkout/domain/repositories/CheckoutRepository";
import {
  CrearPedido,
  ObtenerOfertaParaPago,
} from "../features/checkout/application/CrearPedido";
import { HttpCheckoutRepository } from "../features/checkout/infrastructure/HttpCheckoutRepository";
import type { DependenciasCheckout } from "../features/checkout/presentation/DependenciasCheckout";

/** Adapta la oferta (feature ofertas) a lo que el checkout necesita para pagarla. */
class OfertaParaPagoDesdeOfertas implements OfertaParaPagoRepository {
  constructor(private readonly ofertas: HttpOfertasRepository) {}

  async obtener(
    ofertaId: string,
  ): Promise<Result<OfertaParaPago, "no-encontrada" | "red" | "servidor">> {
    const r = await this.ofertas.obtener(ofertaId);
    if (r.ok) {
      return ok({
        id: r.value.id,
        montoAcordado: r.value.montoActual,
        aceptada: r.value.estado === "Aceptada",
        pedidoId: r.value.pedidoId,
      });
    }
    if (r.error.tipo === "red") return fail("red");
    return fail(
      r.error.tipo === "noEncontrada" || r.error.tipo === "sinPermiso"
        ? "no-encontrada"
        : "servidor",
    );
  }
}

/** Raíz de composición (IoC) del checkout (HU-05.1). */
export function crearDependenciasCheckout(
  http: HttpClient,
  obtenerDetalle: ObtenerDetallePublicacion,
): DependenciasCheckout {
  return {
    crearPedido: new CrearPedido(new HttpCheckoutRepository(http)),
    obtenerOferta: new ObtenerOfertaParaPago(
      new OfertaParaPagoDesdeOfertas(new HttpOfertasRepository(http)),
    ),
    obtenerDetalle,
  };
}
