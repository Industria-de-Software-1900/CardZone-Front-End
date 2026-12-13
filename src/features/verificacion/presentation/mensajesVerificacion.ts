import type { VerificacionFallo } from "../domain/repositories/VerificacionRepository";

export function mensajeVerificacionFallo(f: VerificacionFallo): string {
  switch (f.tipo) {
    case "rechazado":
      return f.mensaje;
    case "red":
      return "Revise su conexión e intente de nuevo.";
    case "sin-permiso":
      return "No tiene permiso para esta acción.";
    case "no-encontrada":
      return "La solicitud o el anuncio ya no existe, o ya fue atendido.";
    case "sesion":
      return "Su sesión expiró.";
    case "servidor":
      return "Algo salió mal. Intente de nuevo.";
  }
}
