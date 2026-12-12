export type MisPublicacionesFallo =
  | { tipo: "sesion" }
  | { tipo: "sinPermiso" }
  | { tipo: "noEncontrada" }
  | { tipo: "conflicto"; mensaje: string }
  | { tipo: "limite"; mensaje: string }
  | { tipo: "servidor" }
  | { tipo: "red" };

/** Texto para el vendedor; los mensajes de 409 y 422 son los del servidor, tal cual. */
export function mensajeDeFallo(fallo: MisPublicacionesFallo): string {
  switch (fallo.tipo) {
    case "red":
      return "Sin conexión con el servidor. Revise su internet e intente de nuevo.";
    case "sesion":
      return "Su sesión expiró. Inicie sesión de nuevo.";
    case "sinPermiso":
      return "No tiene permiso para modificar este anuncio.";
    case "noEncontrada":
      return "Este anuncio ya no existe.";
    case "conflicto":
    case "limite":
      return fallo.mensaje;
    case "servidor":
      return "No se pudo completar la acción. Intente de nuevo.";
  }
}
