import type { Pagina } from "../../../../core/paginacion/Pagina";

/** Estados del backend (Core/Constants/EstadosPedido.cs), en orden del flujo. */
export const ESTADOS_PEDIDO = [
  "Pendiente",
  "Pagado",
  "Enviado",
  "EnPuntoEntrega",
  "Recibido",
  "Completado",
  "Cancelado",
  "EnDisputa",
] as const;

export type EstadoPedido = (typeof ESTADOS_PEDIDO)[number];

/** Pestañas del historial. */
export type TipoHistorial = "compras" | "ventas";

export const esEstadoPedido = (valor: unknown): valor is EstadoPedido =>
  typeof valor === "string" &&
  (ESTADOS_PEDIDO as readonly string[]).includes(valor);

const ETIQUETAS: Record<EstadoPedido, string> = {
  Pendiente: "Pendiente",
  Pagado: "Pagado",
  Enviado: "Enviado",
  EnPuntoEntrega: "En punto de entrega",
  Recibido: "Recibido",
  Completado: "Completado",
  Cancelado: "Cancelado",
  EnDisputa: "En disputa",
};

export const etiquetaEstado = (estado: EstadoPedido): string =>
  ETIQUETAS[estado];

/** Tono del badge: terminado bien, con problema, o en curso. */
export type TonoEstado = "exito" | "problema" | "enCurso";

export function tonoEstado(estado: EstadoPedido): TonoEstado {
  if (estado === "Completado" || estado === "Recibido") return "exito";
  if (estado === "Cancelado" || estado === "EnDisputa") return "problema";
  return "enCurso";
}

/** Fila del historial de compras o ventas. */
export interface PedidoResumen {
  id: string;
  publicacionId: string;
  titulo: string;
  fotoUrl: string | null;
  total: number;
  estado: EstadoPedido;
  /** ISO 8601. */
  creadoEn: string;
  /** Vendedor (en compras) o comprador (en ventas). */
  contraparte: string;
  /** Transferencia, Efectivo o ContraEntrega; null si el backend no lo envía. */
  metodoPago: string | null;
}

/** Solo el pago por transferencia lleva comprobante; sin dato, lo decide el backend. */
export const requiereComprobante = (metodoPago: string | null | undefined) =>
  !metodoPago || metodoPago === "Transferencia";

export type PaginaPedidos = Pagina<PedidoResumen>;

const MESES = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

/** "12 dic 2026" (sin Intl, igual que el formato de moneda). */
export function formatearFechaPedido(iso: string): string {
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return "";
  return `${fecha.getDate()} ${MESES[fecha.getMonth()]} ${fecha.getFullYear()}`;
}
