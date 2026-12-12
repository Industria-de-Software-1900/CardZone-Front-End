/**
 * Estados de una oferta (contrato `docs/api/contrato-ofertas.md`):
 * - `Pendiente`: el último monto lo puso el comprador; responde el vendedor.
 * - `Contraofertada`: el último monto lo puso el vendedor; responde el comprador.
 * - `Aceptada`, `Rechazada`, `Vencida`: resuelta, ya nadie puede responder.
 */
export const ESTADOS_OFERTA = [
  "Pendiente",
  "Contraofertada",
  "Aceptada",
  "Rechazada",
  "Vencida",
] as const;

export type EstadoOferta = (typeof ESTADOS_OFERTA)[number];

export const esEstadoOferta = (valor: unknown): valor is EstadoOferta =>
  typeof valor === "string" &&
  (ESTADOS_OFERTA as readonly string[]).includes(valor);

/** Quién mira la oferta: decide qué acciones le corresponden. */
export type RolOferta = "comprador" | "vendedor";

/** Cada monto propuesto en la negociación, del más antiguo al más reciente. */
export interface RondaOferta {
  autorId: string;
  monto: number;
  /** ISO 8601. */
  creadaEn: string;
}

export interface Oferta {
  id: string;
  publicacionId: string;
  conversacionId: string;
  compradorId: string;
  vendedorId: string;
  /** Precio del anuncio cuando se abrió la oferta. */
  precioPublicado: number;
  /** Último monto propuesto (el que se acepta o se rechaza). */
  montoActual: number;
  estado: EstadoOferta;
  rondas: RondaOferta[];
  /** Fin del plazo de respuesta (48 h desde el último monto), ISO 8601. */
  venceEn: string | null;
  /** Pedido creado por el backend al aceptar; el total es `montoActual`. */
  pedidoId: string | null;
  /** ISO 8601. */
  creadaEn: string;
  publicacion: { titulo: string; fotoUrl: string | null };
}

/** Horas que tiene la otra parte para responder un monto. */
export const PLAZO_RESPUESTA_HORAS = 48;
