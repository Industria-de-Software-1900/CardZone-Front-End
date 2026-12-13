import type { ErroresAlerta } from "../validation/reglasAlerta";

export type AlertasFallo =
  | { tipo: "sesion" }
  | { tipo: "noEncontrada" }
  | { tipo: "validacion"; errores: ErroresAlerta }
  | { tipo: "limite"; mensaje: string }
  | { tipo: "servidor" }
  | { tipo: "red" };

/** Texto para el usuario; el del 422 es el que manda el servidor. */
export function mensajeDeFallo(fallo: AlertasFallo): string {
  switch (fallo.tipo) {
    case "red":
      return "Sin conexión con el servidor. Revise su internet e intente de nuevo.";
    case "sesion":
      return "Su sesión expiró. Inicie sesión de nuevo.";
    case "noEncontrada":
      return "Esta alerta ya no existe.";
    case "limite":
      return fallo.mensaje;
    case "validacion":
      return (
        Object.values(fallo.errores).find((m) => m) ??
        "Revise los datos de la alerta."
      );
    case "servidor":
      return "No se pudo completar la acción. Intente de nuevo.";
  }
}
