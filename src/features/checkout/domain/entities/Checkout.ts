/** Códigos del backend (MetodosPagoPublicacion / TiposEntregaPublicacion). */
export type MetodoPago = "Transferencia" | "Efectivo" | "ContraEntrega";
export type TipoEntrega = "EnPersona" | "Encomienda";

const METODOS: readonly MetodoPago[] = [
  "Transferencia",
  "Efectivo",
  "ContraEntrega",
];
const ENTREGAS: readonly TipoEntrega[] = ["EnPersona", "Encomienda"];

export const esMetodoPago = (v: unknown): v is MetodoPago =>
  METODOS.some((m) => m === v);
export const esTipoEntrega = (v: unknown): v is TipoEntrega =>
  ENTREGAS.some((e) => e === v);

/**
 * Combinaciones posibles: el efectivo se paga al verse en persona y el pago
 * contra entrega solo existe con encomienda.
 */
const ENTREGAS_POR_METODO: Record<MetodoPago, readonly TipoEntrega[]> = {
  Transferencia: ENTREGAS,
  Efectivo: ["EnPersona"],
  ContraEntrega: ["Encomienda"],
};

export const entregaCompatible = (metodo: MetodoPago, entrega: TipoEntrega) =>
  ENTREGAS_POR_METODO[metodo].includes(entrega);

/** Solo lo que acepta el vendedor, en el orden de la app. */
export interface OpcionesCheckout {
  metodosPago: MetodoPago[];
  tiposEntrega: TipoEntrega[];
}

export function opcionesDelVendedor(
  metodosPago: readonly string[],
  tiposEntrega: readonly string[],
): OpcionesCheckout {
  return {
    metodosPago: METODOS.filter((m) => metodosPago.includes(m)),
    tiposEntrega: ENTREGAS.filter((e) => tiposEntrega.includes(e)),
  };
}

export interface SeleccionCheckout {
  metodoPago: MetodoPago | null;
  tipoEntrega: TipoEntrega | null;
  puntoEncuentro: string;
}

/** Preselecciona cuando el vendedor acepta una sola opción. */
export function seleccionInicial(op: OpcionesCheckout): SeleccionCheckout {
  return {
    metodoPago: op.metodosPago.length === 1 ? op.metodosPago[0]! : null,
    tipoEntrega: op.tiposEntrega.length === 1 ? op.tiposEntrega[0]! : null,
    puntoEncuentro: "",
  };
}

export const PUNTO_ENCUENTRO_MINIMO = 3;
export const PUNTO_ENCUENTRO_MAXIMO = 200;

export type CampoCheckout = "metodoPago" | "tipoEntrega" | "puntoEncuentro";
export type ErroresCheckout = Partial<Record<CampoCheckout, string>>;

export function validarCheckout(
  s: SeleccionCheckout,
  op: OpcionesCheckout,
): ErroresCheckout {
  const errores: ErroresCheckout = {};
  if (!s.metodoPago || !op.metodosPago.includes(s.metodoPago)) {
    errores.metodoPago = "Elige cómo vas a pagar.";
  }
  if (!s.tipoEntrega || !op.tiposEntrega.includes(s.tipoEntrega)) {
    errores.tipoEntrega = "Elige cómo vas a recibirlo.";
  } else if (s.metodoPago && !entregaCompatible(s.metodoPago, s.tipoEntrega)) {
    errores.tipoEntrega =
      s.metodoPago === "Efectivo"
        ? "El pago en efectivo es solo con entrega en persona."
        : "El pago contra entrega es solo con encomienda.";
  }
  if (s.tipoEntrega === "EnPersona") {
    const punto = s.puntoEncuentro.trim();
    if (punto.length < PUNTO_ENCUENTRO_MINIMO) {
      errores.puntoEncuentro = "Indica el punto de encuentro.";
    } else if (punto.length > PUNTO_ENCUENTRO_MAXIMO) {
      errores.puntoEncuentro = `Máximo ${PUNTO_ENCUENTRO_MAXIMO} caracteres.`;
    }
  }
  return errores;
}

export const hayErroresCheckout = (e: ErroresCheckout) =>
  Object.values(e).some(Boolean);

/** El envío solo se cobra con encomienda. */
export const costoEntrega = (
  tipoEntrega: TipoEntrega | null,
  costoEnvio: number,
) => (tipoEntrega === "Encomienda" ? costoEnvio : 0);

export const totalCheckout = (precio: number | null, costo: number) =>
  (precio ?? 0) + costo;

/** Oferta aceptada que se está pagando (HU-07.2): el total parte del monto acordado. */
export interface OfertaParaPago {
  id: string;
  /** Monto acordado en la negociación (reemplaza el precio publicado). */
  montoAcordado: number;
  aceptada: boolean;
  /** Si ya existe el pedido de esta oferta, se va a su seguimiento. */
  pedidoId: string | null;
}

export interface NuevoPedido {
  publicacionId: string;
  /** Si viene, el pedido sale de una oferta aceptada: POST /ofertas/{id}/pedido. */
  ofertaId?: string | null;
  metodoPago: MetodoPago;
  tipoEntrega: TipoEntrega;
  puntoEncuentro: string | null;
}

export interface PedidoCreado {
  id: string;
  metodoPago: MetodoPago;
}

/** Transferencia lleva a subir el comprobante; efectivo y contra entrega, al detalle. */
export const vaAlPago = (p: PedidoCreado) => p.metodoPago === "Transferencia";
