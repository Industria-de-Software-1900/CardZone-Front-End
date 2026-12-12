import type { SelectorFallo } from "../application/SelectorComprobante";
import type { PagoFallo } from "../domain/repositories/PagosRepository";

export function mensajePagoFallo(fallo: PagoFallo): string {
  switch (fallo.tipo) {
    case "rechazado":
      return fallo.mensaje;
    case "red":
      return "Revisa tu conexión e inténtalo de nuevo.";
    case "no-encontrado":
      return "No encontramos este pedido.";
    case "sin-permiso":
      return "No tienes acceso a este pedido.";
    case "sesion":
      return "Tu sesión expiró.";
    case "servidor":
      return "Algo salió mal. Inténtalo de nuevo.";
  }
}

export const mensajeSelectorFallo = (fallo: SelectorFallo): string =>
  fallo === "sin-permiso"
    ? "Permite el acceso a la cámara en los ajustes del dispositivo."
    : "No se pudo abrir el selector. Inténtalo de nuevo.";
