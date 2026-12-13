export type DeseosFallo =
  | { tipo: "sesion" }
  | { tipo: "noEncontrada" }
  | { tipo: "servidor" }
  | { tipo: "red" };

export function mensajeDeFallo(fallo: DeseosFallo): string {
  switch (fallo.tipo) {
    case "red":
      return "Sin conexión con el servidor. Revise su internet e intente de nuevo.";
    case "sesion":
      return "Su sesión expiró. Inicie sesión de nuevo.";
    case "noEncontrada":
      return "Este anuncio ya no existe.";
    case "servidor":
      return "No se pudo completar la acción. Intente de nuevo.";
  }
}
