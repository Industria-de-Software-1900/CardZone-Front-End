import type { EstadoOferta, Oferta, RolOferta } from "../entities/Oferta";

/** Qué puede hacer quien mira la oferta. El backend vuelve a comprobar todo. */
export interface AccionesOferta {
  /** `null` si quien mira no participa de la oferta. */
  rol: RolOferta | null;
  /** Aceptar, rechazar o contraofertar: solo quien tiene el turno. */
  puedeResponder: boolean;
  /** Solo el comprador, con la oferta aceptada y el pedido creado. */
  puedeIrAlPago: boolean;
  /** De quién se espera respuesta; `null` si ya está resuelta. */
  esperandoA: RolOferta | null;
}

export function rolEnOferta(
  oferta: Oferta,
  miId: string | null,
): RolOferta | null {
  if (!miId) return null;
  if (miId === oferta.compradorId) return "comprador";
  if (miId === oferta.vendedorId) return "vendedor";
  return null;
}

/** Quién debe responder según el estado. */
export function turnoDe(estado: EstadoOferta): RolOferta | null {
  if (estado === "Pendiente") return "vendedor";
  if (estado === "Contraofertada") return "comprador";
  return null;
}

/** El estado a mostrar: una oferta abierta cuyo plazo ya pasó se ve como vencida. */
export function estadoVigente(oferta: Oferta, ahora: Date): EstadoOferta {
  const abierta = turnoDe(oferta.estado) !== null;
  if (abierta && oferta.venceEn) {
    const vence = new Date(oferta.venceEn).getTime();
    if (!Number.isNaN(vence) && vence <= ahora.getTime()) return "Vencida";
  }
  return oferta.estado;
}

export function accionesDeOferta(
  oferta: Oferta,
  miId: string | null,
  ahora: Date,
): AccionesOferta {
  const rol = rolEnOferta(oferta, miId);
  const esperandoA = turnoDe(estadoVigente(oferta, ahora));
  return {
    rol,
    puedeResponder: rol !== null && esperandoA === rol,
    // Aceptar ya no crea el pedido: el comprador lo crea en el checkout de la oferta.
    puedeIrAlPago: rol === "comprador" && oferta.estado === "Aceptada",
    esperandoA,
  };
}

/** Quién propuso el monto actual. */
export function autorDelMontoActual(oferta: Oferta): RolOferta {
  const ultima = oferta.rondas[oferta.rondas.length - 1];
  if (ultima) {
    return ultima.autorId === oferta.vendedorId ? "vendedor" : "comprador";
  }
  return oferta.estado === "Contraofertada" ? "vendedor" : "comprador";
}

export type TonoOferta = "enCurso" | "exito" | "problema";

const ETIQUETAS: Record<EstadoOferta, { texto: string; tono: TonoOferta }> = {
  Pendiente: { texto: "Pendiente", tono: "enCurso" },
  Contraofertada: { texto: "Contraoferta", tono: "enCurso" },
  Aceptada: { texto: "Aceptada", tono: "exito" },
  Rechazada: { texto: "Rechazada", tono: "problema" },
  Vencida: { texto: "Vencida", tono: "problema" },
};

/** Texto del estado (el color nunca es la única señal) y su tono. */
export const etiquetaEstadoOferta = (estado: EstadoOferta) => ETIQUETAS[estado];
