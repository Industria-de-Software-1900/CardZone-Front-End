import type { BloqueoConversacion } from "../entities/Conversacion";

/** Aviso bajo un mensaje marcado como riesgoso (color + icono + texto). */
export const AVISO_RIESGO =
  "Posible riesgo: no pague ni comparta datos personales fuera de CARDZONE.";

export const puedeEscribir = (bloqueo: BloqueoConversacion): boolean =>
  bloqueo === "ninguno";

/** Texto del aviso fijo cuando hay un bloqueo; null si se puede conversar. */
export function textoBloqueo(
  bloqueo: BloqueoConversacion,
  nombre: string,
): string | null {
  switch (bloqueo) {
    case "yo":
      return `Usted bloqueó a ${nombre}. No pueden enviarse mensajes.`;
    case "otro":
      return "No puede enviar mensajes a este usuario.";
    case "ninguno":
      return null;
  }
}
