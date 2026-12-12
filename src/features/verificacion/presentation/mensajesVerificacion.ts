import type { VerificacionFallo } from "../domain/repositories/VerificacionRepository";

export function mensajeVerificacionFallo(f: VerificacionFallo): string {
  switch (f.tipo) {
    case "rechazado":
      return f.mensaje;
    case "red":
      return "Revisa tu conexión e inténtalo de nuevo.";
    case "sin-permiso":
      return "Necesitas el rol Verificador para esta acción.";
    case "no-encontrada":
      return "La solicitud ya no existe o fue atendida.";
    case "sesion":
      return "Tu sesión expiró.";
    case "servidor":
      return "Algo salió mal. Inténtalo de nuevo.";
  }
}
