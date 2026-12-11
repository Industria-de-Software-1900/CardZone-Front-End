import { parsearMonto } from "../../../../core/format/moneda";
import {
  MAX_CIUDAD,
  MAX_DESCRIPCION,
  modalidadLlevaPrecio,
  type DatosPaso3,
} from "../entities/DatosPaso3";

export type CampoPaso3 = keyof DatosPaso3;
export type ErroresPaso3 = Partial<Record<CampoPaso3, string>>;

/** Una regla por campo; replican las de `DatosPublicacionValidator` del backend. */
export interface ReglaPaso3 {
  campo: CampoPaso3;
  validar(datos: DatosPaso3): string | undefined;
}

const reglaModalidad: ReglaPaso3 = {
  campo: "modalidad",
  validar: (d) => (d.modalidad ? undefined : "Seleccione la modalidad"),
};

const reglaPrecio: ReglaPaso3 = {
  campo: "precio",
  validar: (d) => {
    if (!modalidadLlevaPrecio(d.modalidad)) return undefined;
    if (d.precio.trim() === "") return "Ingrese el precio";
    const monto = parsearMonto(d.precio);
    if (monto === null) {
      return "Ingrese un precio válido, por ejemplo 3500.00 (hasta 2 decimales)";
    }
    return monto > 0 ? undefined : "El precio debe ser mayor que 0";
  },
};

const reglaMetodosPago: ReglaPaso3 = {
  campo: "metodosPago",
  validar: (d) =>
    modalidadLlevaPrecio(d.modalidad) && d.metodosPago.length === 0
      ? "Seleccione al menos un método de pago"
      : undefined,
};

const reglaTipoEntrega: ReglaPaso3 = {
  campo: "tipoEntrega",
  validar: (d) =>
    d.tipoEntrega.length === 0
      ? "Seleccione al menos un tipo de entrega"
      : undefined,
};

const reglaCiudad: ReglaPaso3 = {
  campo: "ciudad",
  validar: (d) => {
    const ciudad = d.ciudad.trim();
    if (ciudad === "") return "Ingrese la ciudad";
    return ciudad.length > MAX_CIUDAD
      ? `La ciudad no puede exceder los ${MAX_CIUDAD} caracteres`
      : undefined;
  },
};

const reglaCostoEnvio: ReglaPaso3 = {
  campo: "costoEnvio",
  validar: (d) => {
    if (!d.tipoEntrega.includes("Encomienda")) return undefined;
    if (d.costoEnvio.trim() === "") return "Ingrese el costo del envío";
    return parsearMonto(d.costoEnvio) === null
      ? "Ingrese un costo válido, por ejemplo 150.00"
      : undefined;
  },
};

const reglaDescripcion: ReglaPaso3 = {
  campo: "descripcion",
  validar: (d) =>
    d.descripcion.length > MAX_DESCRIPCION
      ? `La descripción no puede exceder los ${MAX_DESCRIPCION} caracteres`
      : undefined,
};

export const REGLAS_PASO3: readonly ReglaPaso3[] = [
  reglaModalidad,
  reglaPrecio,
  reglaMetodosPago,
  reglaTipoEntrega,
  reglaCiudad,
  reglaCostoEnvio,
  reglaDescripcion,
];

export function validarPaso3(datos: DatosPaso3): ErroresPaso3 {
  const errores: ErroresPaso3 = {};
  for (const regla of REGLAS_PASO3) {
    const error = regla.validar(datos);
    if (error) errores[regla.campo] = error;
  }
  return errores;
}

export function esPaso3Completo(datos: DatosPaso3): boolean {
  return Object.keys(validarPaso3(datos)).length === 0;
}
