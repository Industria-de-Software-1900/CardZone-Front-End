import { fail } from "../../../core/result/Result";
import {
  hayErroresCheckout,
  validarCheckout,
  type OpcionesCheckout,
  type SeleccionCheckout,
} from "../domain/entities/Checkout";
import type { CheckoutRepository } from "../domain/repositories/CheckoutRepository";

/** Confirma la compra: valida la selección contra lo que acepta el vendedor. */
export class CrearPedido {
  constructor(private readonly repo: CheckoutRepository) {}

  async ejecutar(
    publicacionId: string,
    seleccion: SeleccionCheckout,
    opciones: OpcionesCheckout,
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
      metodoPago: seleccion.metodoPago,
      tipoEntrega: seleccion.tipoEntrega,
      puntoEncuentro:
        seleccion.tipoEntrega === "EnPersona"
          ? seleccion.puntoEncuentro.trim()
          : null,
    });
  }
}
