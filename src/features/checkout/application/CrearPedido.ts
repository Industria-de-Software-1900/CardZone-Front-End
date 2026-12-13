import { fail } from "../../../core/result/Result";
import {
  hayErroresCheckout,
  validarCheckout,
  type OpcionesCheckout,
  type SeleccionCheckout,
} from "../domain/entities/Checkout";
import type {
  CheckoutRepository,
  OfertaParaPagoRepository,
} from "../domain/repositories/CheckoutRepository";

/** Confirma la compra: valida la selección contra lo que acepta el vendedor. */
export class CrearPedido {
  constructor(private readonly repo: CheckoutRepository) {}

  async ejecutar(
    publicacionId: string,
    seleccion: SeleccionCheckout,
    opciones: OpcionesCheckout,
    ofertaId: string | null = null,
  ) {
    const errores = validarCheckout(seleccion, opciones);
    if (
      hayErroresCheckout(errores) ||
      !seleccion.metodoPago ||
      !seleccion.tipoEntrega
    ) {
      return fail({
        tipo: "rechazado" as const,
        mensaje: Object.values(errores).find(Boolean) ?? "Revisa tu pedido.",
      });
    }
    return this.repo.crearPedido({
      publicacionId,
      ofertaId,
      metodoPago: seleccion.metodoPago,
      tipoEntrega: seleccion.tipoEntrega,
      puntoEncuentro:
        seleccion.tipoEntrega === "EnPersona"
          ? seleccion.puntoEncuentro.trim()
          : null,
    });
  }
}

/** Oferta aceptada que el comprador va a pagar. */
export class ObtenerOfertaParaPago {
  constructor(private readonly repo: OfertaParaPagoRepository) {}
  ejecutar(ofertaId: string) {
    return this.repo.obtener(ofertaId);
  }
}
