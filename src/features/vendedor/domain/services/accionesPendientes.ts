import type {
  AccionPendiente,
  TipoAccionPendiente,
} from "../entities/ResumenVendedor";

const ETIQUETAS: Record<TipoAccionPendiente, string> = {
  ComprobantesPorConfirmar: "Comprobantes por confirmar",
  PedidosPorEnviar: "Pedidos por enviar",
  OfertasSinResponder: "Ofertas sin responder",
};

const TIPOS: readonly TipoAccionPendiente[] = [
  "ComprobantesPorConfirmar",
  "PedidosPorEnviar",
  "OfertasSinResponder",
];

export const esTipoAccion = (valor: unknown): valor is TipoAccionPendiente =>
  TIPOS.some((t) => t === valor);

export const etiquetaAccion = (tipo: TipoAccionPendiente): string =>
  ETIQUETAS[tipo];

/** Solo las acciones que requieren atención: las que tienen cantidad, en el orden del backend. */
export const accionesVisibles = (
  acciones: readonly AccionPendiente[],
): AccionPendiente[] => acciones.filter((a) => a.cantidad > 0);
