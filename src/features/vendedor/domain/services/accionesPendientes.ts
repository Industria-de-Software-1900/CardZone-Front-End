import type {
  AccionPendiente,
  TipoAccionPendiente,
} from "../entities/ResumenVendedor";

const ETIQUETAS: Record<TipoAccionPendiente, string> = {
  ComprobantesPorConfirmar: "Comprobantes por confirmar",
  PedidosPorEnviar: "Pedidos por enviar",
  OfertasSinResponder: "Ofertas sin responder",
};

export const TIPOS_ACCION: readonly TipoAccionPendiente[] = [
  "ComprobantesPorConfirmar",
  "PedidosPorEnviar",
  "OfertasSinResponder",
];

export const esTipoAccion = (valor: unknown): valor is TipoAccionPendiente =>
  TIPOS_ACCION.some((t) => t === valor);

export const etiquetaAccion = (tipo: TipoAccionPendiente): string =>
  ETIQUETAS[tipo];

/** Solo las acciones que requieren atención: las que tienen cantidad, en el orden del backend. */
export const accionesVisibles = (
  acciones: readonly AccionPendiente[],
): AccionPendiente[] => acciones.filter((a) => a.cantidad > 0);

/**
 * A dónde lleva cada acción pendiente. El backend solo envía cantidades, así que se abre
 * la lista ya filtrada: ventas por estado, o los chats donde se responden las ofertas.
 */
export type DestinoAccion =
  | { pantalla: "ventas"; estado: "Pendiente" | "Pagado" }
  | { pantalla: "conversaciones" };

const DESTINOS: Record<TipoAccionPendiente, DestinoAccion> = {
  ComprobantesPorConfirmar: { pantalla: "ventas", estado: "Pendiente" },
  PedidosPorEnviar: { pantalla: "ventas", estado: "Pagado" },
  OfertasSinResponder: { pantalla: "conversaciones" },
};

export const destinoAccion = (tipo: TipoAccionPendiente): DestinoAccion =>
  DESTINOS[tipo];
