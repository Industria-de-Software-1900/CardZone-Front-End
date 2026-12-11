/** Valores idénticos a los del backend (`ModalidadesPublicacion`, etc.). */
export type ModalidadPublicacion = "Venta" | "Trade" | "VentaTrade";
export type MetodoPago = "Transferencia" | "Efectivo" | "ContraEntrega";
export type TipoEntrega = "EnPersona" | "Encomienda";

export const MODALIDADES: readonly ModalidadPublicacion[] = [
  "Venta",
  "Trade",
  "VentaTrade",
];
export const METODOS_PAGO: readonly MetodoPago[] = [
  "Transferencia",
  "Efectivo",
  "ContraEntrega",
];
export const TIPOS_ENTREGA: readonly TipoEntrega[] = [
  "EnPersona",
  "Encomienda",
];

export const MAX_DESCRIPCION = 1000;
export const MAX_CIUDAD = 80;

/** Paso 3: precio, modalidad y entrega. Los montos se guardan como texto, tal como se escriben. */
export interface DatosPaso3 {
  modalidad: ModalidadPublicacion | null;
  precio: string;
  metodosPago: MetodoPago[];
  tipoEntrega: TipoEntrega[];
  ciudad: string;
  costoEnvio: string;
  descripcion: string;
}

export const crearDatosPaso3Inicial = (): DatosPaso3 => ({
  modalidad: null,
  precio: "",
  metodosPago: [],
  tipoEntrega: [],
  ciudad: "",
  costoEnvio: "",
  descripcion: "",
});

/** El precio solo aplica si hay venta; en Trade se oculta y no se envía. */
export const modalidadLlevaPrecio = (
  modalidad: ModalidadPublicacion | null,
): boolean => modalidad === "Venta" || modalidad === "VentaTrade";
