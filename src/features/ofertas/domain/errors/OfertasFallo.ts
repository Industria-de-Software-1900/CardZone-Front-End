/** Conflictos de estado que el backend responde con 409 y un `code`. */
export type CodigoConflictoOferta =
  | "OfertaActivaExistente"
  | "NoEsSuTurno"
  | "OfertaResuelta"
  | "OfertaVencida"
  | "PublicacionNoActiva"
  | "Conflicto";

export type OfertasFallo =
  | { tipo: "sesion" }
  | { tipo: "red" }
  | { tipo: "servidor" }
  | { tipo: "noEncontrada" }
  | { tipo: "sinPermiso" }
  | { tipo: "invalido"; mensaje: string }
  | {
      tipo: "conflicto";
      codigo: CodigoConflictoOferta;
      mensaje: string;
      /** Con `OfertaActivaExistente`: el chat donde está la oferta en curso. */
      conversacionId?: string;
    };

export const MENSAJES_CONFLICTO: Record<CodigoConflictoOferta, string> = {
  OfertaActivaExistente:
    "Ya tiene una oferta en curso para este anuncio. Revísela en el chat.",
  NoEsSuTurno: "Esta oferta espera la respuesta de la otra parte.",
  OfertaResuelta: "Esta oferta ya fue respondida.",
  OfertaVencida: "Esta oferta venció sin respuesta.",
  PublicacionNoActiva: "Este anuncio ya no acepta ofertas.",
  Conflicto: "La oferta cambió mientras respondía. Revise su estado actual.",
};

export function mensajeDeFalloOferta(fallo: OfertasFallo): string {
  switch (fallo.tipo) {
    case "red":
      return "Sin conexión con el servidor. Revise su internet e intente de nuevo.";
    case "sesion":
      return "Su sesión expiró. Inicie sesión de nuevo.";
    case "noEncontrada":
      return "Esta oferta ya no existe.";
    case "sinPermiso":
      return "No puede responder esta oferta.";
    case "invalido":
    case "conflicto":
      return fallo.mensaje;
    case "servidor":
      return "No se pudo completar la acción. Intente de nuevo.";
  }
}
