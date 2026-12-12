import type { HttpClient } from "../core/http/HttpClient";
import type { ObtenerDetallePublicacion } from "../features/catalog/application/ConsultasPublicaciones";
import { CrearPedido } from "../features/checkout/application/CrearPedido";
import { HttpCheckoutRepository } from "../features/checkout/infrastructure/HttpCheckoutRepository";
import type { DependenciasCheckout } from "../features/checkout/presentation/DependenciasCheckout";

/** Raíz de composición (IoC) del checkout (HU-05.1). */
export function crearDependenciasCheckout(
  http: HttpClient,
  obtenerDetalle: ObtenerDetallePublicacion,
): DependenciasCheckout {
  return {
    crearPedido: new CrearPedido(new HttpCheckoutRepository(http)),
    obtenerDetalle,
  };
}
