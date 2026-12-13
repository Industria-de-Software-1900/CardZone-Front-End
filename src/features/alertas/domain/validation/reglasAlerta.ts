import { parsearMonto } from "../../../../core/format/moneda";
import {
  MAX_CIUDAD_ALERTA,
  MAX_TEXTO_ALERTA,
  type NuevaAlerta,
} from "../entities/Alerta";

/** Lo que escribe la persona en el formulario (los montos como texto). */
export interface FormularioAlerta {
  texto: string;
  categoria: string | null;
  condicion: string[];
  ciudad: string;
  precioMaximo: string;
}

export type CampoAlerta =
  "general" | "texto" | "condicion" | "ciudad" | "precioMaximo";
export type ErroresAlerta = Partial<Record<CampoAlerta, string>>;

export const crearFormularioAlertaVacio = (): FormularioAlerta => ({
  texto: "",
  categoria: null,
  condicion: [],
  ciudad: "",
  precioMaximo: "",
});

/** Mismas reglas que el validador del backend (`CrearAlertaRequestValidator`). */
export function validarAlerta(f: FormularioAlerta): ErroresAlerta {
  const errores: ErroresAlerta = {};
  const texto = f.texto.trim();
  const ciudad = f.ciudad.trim();
  const precio = f.precioMaximo.trim();

  if (texto.length > MAX_TEXTO_ALERTA) {
    errores.texto = `El texto no puede exceder los ${MAX_TEXTO_ALERTA} caracteres.`;
  }
  if (ciudad.length > MAX_CIUDAD_ALERTA) {
    errores.ciudad = `La ciudad no puede exceder los ${MAX_CIUDAD_ALERTA} caracteres.`;
  }
  if (f.condicion.length > 0 && !f.categoria) {
    errores.condicion =
      "Para filtrar por condición elija también la categoría.";
  }
  if (precio !== "") {
    const monto = parsearMonto(precio);
    if (monto === null || monto <= 0) {
      errores.precioMaximo = "Ingrese un precio máximo mayor a 0.";
    }
  }
  const tieneCriterio =
    texto !== "" ||
    !!f.categoria ||
    f.condicion.length > 0 ||
    ciudad !== "" ||
    precio !== "";
  if (!tieneCriterio) {
    errores.general =
      "Indique al menos un criterio: texto, categoría, condición, ciudad o precio máximo.";
  }
  return errores;
}

export const esAlertaValida = (f: FormularioAlerta): boolean =>
  Object.keys(validarAlerta(f)).length === 0;

export function construirNuevaAlerta(f: FormularioAlerta): NuevaAlerta {
  const texto = f.texto.trim();
  const ciudad = f.ciudad.trim();
  return {
    texto: texto === "" ? null : texto,
    categoria: f.categoria,
    condicion: f.condicion,
    ciudad: ciudad === "" ? null : ciudad,
    precioMaximo:
      f.precioMaximo.trim() === "" ? null : parsearMonto(f.precioMaximo),
  };
}
