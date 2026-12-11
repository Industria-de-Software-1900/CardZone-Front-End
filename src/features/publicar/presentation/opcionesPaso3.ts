import type {
  MetodoPago,
  ModalidadPublicacion,
  TipoEntrega,
} from "../domain/entities/DatosPaso3";

export const OPCIONES_MODALIDAD: readonly {
  id: ModalidadPublicacion;
  etiqueta: string;
}[] = [
  { id: "Venta", etiqueta: "Solo vender" },
  { id: "Trade", etiqueta: "Trade" },
  { id: "VentaTrade", etiqueta: "Trade/Venta" },
];

export const OPCIONES_PAGO: readonly { id: MetodoPago; etiqueta: string }[] = [
  { id: "Transferencia", etiqueta: "Transferencia" },
  { id: "Efectivo", etiqueta: "Efectivo" },
  { id: "ContraEntrega", etiqueta: "Contra entrega" },
];

export const OPCIONES_ENTREGA: readonly {
  id: TipoEntrega;
  etiqueta: string;
}[] = [
  { id: "EnPersona", etiqueta: "En persona" },
  { id: "Encomienda", etiqueta: "Envío por encomienda" },
];
