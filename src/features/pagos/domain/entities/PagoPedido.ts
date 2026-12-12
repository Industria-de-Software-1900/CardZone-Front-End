/** Estados del pago por transferencia de un pedido. */
export const ESTADOS_PAGO = [
  "PendienteComprobante",
  "ComprobanteEnviado",
  "Confirmado",
  "Rechazado",
  "Reembolsado",
] as const;

export type EstadoPago = (typeof ESTADOS_PAGO)[number];

export const esEstadoPago = (valor: unknown): valor is EstadoPago =>
  typeof valor === "string" &&
  (ESTADOS_PAGO as readonly string[]).includes(valor);

/** Quién mira el pedido: decide qué parte de la pantalla se muestra. */
export type RolPedido = "comprador" | "vendedor";

export interface Comprobante {
  url: string;
  mimeType: string;
  nombre: string;
  /** ISO 8601. */
  subidoEn: string | null;
}

export interface PagoPedido {
  pedidoId: string;
  rol: RolPedido;
  total: number;
  estado: EstadoPago;
  comprobante: Comprobante | null;
  /** Fin del plazo de 48 h del vendedor para decidir (ISO 8601). */
  venceEn: string | null;
  motivoRechazo: string | null;
}

/** Archivo elegido en el dispositivo, antes de subirlo. */
export interface ArchivoComprobante {
  uri: string;
  nombre: string;
  mimeType: string;
  tamanoBytes: number | null;
  /** Web: el File del navegador, para enviarlo en el FormData. */
  archivoWeb?: Blob;
}

export const PLAZO_CONFIRMACION_HORAS = 48;

/** historial_estado_pedido.nota es varchar(300) menos el prefijo (NotaRechazoPago). */
export const LONGITUD_MAXIMA_MOTIVO = 277;

const ETIQUETAS: Record<EstadoPago, string> = {
  PendienteComprobante: "Pendiente de comprobante",
  ComprobanteEnviado: "Comprobante en revisión",
  Confirmado: "Pago confirmado",
  Rechazado: "Comprobante rechazado",
  Reembolsado: "Pago reembolsado",
};

export const etiquetaEstadoPago = (estado: EstadoPago): string =>
  ETIQUETAS[estado];

export const esPdf = (mimeType: string): boolean =>
  mimeType.toLowerCase() === "application/pdf";

/** El comprador sube (o vuelve a subir tras un rechazo). */
export const puedeSubirComprobante = (pago: PagoPedido): boolean =>
  pago.rol === "comprador" &&
  (pago.estado === "PendienteComprobante" || pago.estado === "Rechazado");

/** El vendedor confirma o rechaza un comprobante enviado. */
export const puedeDecidir = (pago: PagoPedido): boolean =>
  pago.rol === "vendedor" &&
  pago.estado === "ComprobanteEnviado" &&
  pago.comprobante !== null;

/**
 * Horas que le quedan al vendedor, redondeadas hacia arriba (0 si venció).
 * null si el backend no informa el plazo.
 */
export function horasRestantes(
  venceEn: string | null,
  ahora: number = Date.now(),
): number | null {
  if (!venceEn) return null;
  const fin = new Date(venceEn).getTime();
  if (Number.isNaN(fin)) return null;
  return Math.max(0, Math.ceil((fin - ahora) / 3_600_000));
}
