export type MensajesFallo =
  | { tipo: "sesion" }
  | { tipo: "noEncontrada" }
  | { tipo: "invalido"; mensaje: string }
  | { tipo: "servidor" }
  | { tipo: "red" };

export function mensajeDeFallo(fallo: MensajesFallo): string {
  switch (fallo.tipo) {
    case "red":
      return "Sin conexión con el servidor. Revise su internet e intente de nuevo.";
    case "sesion":
      return "Su sesión expiró. Inicie sesión de nuevo.";
    case "noEncontrada":
      return "Esta conversación ya no existe.";
    case "invalido":
      return fallo.mensaje;
    case "servidor":
      return "No se pudo completar la acción. Intente de nuevo.";
  }
}
