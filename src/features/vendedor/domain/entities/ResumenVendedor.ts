/** Valores idénticos a `TiposAccionPendiente` del backend. */
export type TipoAccionPendiente =
  "ComprobantesPorConfirmar" | "PedidosPorEnviar" | "OfertasSinResponder";

export interface VentasMes {
  /** Mes en formato `yyyy-MM`, en hora de Honduras. */
  mes: string;
  cantidad: number;
  /** Monto en lempiras. */
  monto: number;
}

export interface PorCobrar {
  cantidad: number;
  /** Monto en lempiras. */
  monto: number;
}

export interface AccionPendiente {
  tipo: TipoAccionPendiente;
  cantidad: number;
}

export interface ResumenVendedor {
  ventasMes: VentasMes;
  porCobrar: PorCobrar;
  acciones: AccionPendiente[];
}
