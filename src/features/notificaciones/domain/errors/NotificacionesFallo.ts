export type NotificacionesFallo =
  | { tipo: "sesion" }
  | { tipo: "noEncontrada" }
  | { tipo: "obligatoria"; mensaje: string }
  | { tipo: "servidor" }
  | { tipo: "red" };

export function mensajeDeFallo(fallo: NotificacionesFallo): string {
  switch (fallo.tipo) {
    case "red":
      return "Sin conexión con el servidor. Revise su internet e intente de nuevo.";
    case "sesion":
      return "Su sesión expiró. Inicie sesión de nuevo.";
    case "noEncontrada":
      return "Este aviso ya no existe.";
    case "obligatoria":
      return fallo.mensaje;
    case "servidor":
      return "No se pudo completar la acción. Intente de nuevo.";
  }
}
