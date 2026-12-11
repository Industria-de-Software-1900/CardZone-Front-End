import type { OpcionesFiltro } from "../entities/FiltrosBusqueda";

/** Mismos límites que `BuscarPublicacionesQueryValidator` del backend. */
export const MAX_CONDICION = 20;
export const MAX_CIUDAD = 80;

export type CampoFiltro = "condicion" | "precioMin" | "precioMax" | "ciudad";
export type ErroresFiltros = Partial<Record<CampoFiltro, string>>;

/** Valida los filtros del panel. Devuelve un mensaje por campo inválido; vacío si todo está bien. */
export function validarFiltros(filtros: OpcionesFiltro): ErroresFiltros {
  const errores: ErroresFiltros = {};
  const { precioMin, precioMax, condicion, ciudad } = filtros;

  if (precioMin !== null && precioMin < 0) {
    errores.precioMin = "El precio mínimo no puede ser negativo";
  }
  if (precioMax !== null && precioMax < 0) {
    errores.precioMax = "El precio máximo no puede ser negativo";
  } else if (
    precioMin !== null &&
    precioMax !== null &&
    precioMax < precioMin
  ) {
    errores.precioMax = "El precio máximo no puede ser menor que el mínimo";
  }
  if (condicion !== null && condicion.length > MAX_CONDICION) {
    errores.condicion = `La condición no puede exceder los ${MAX_CONDICION} caracteres`;
  }
  if (ciudad !== null && ciudad.length > MAX_CIUDAD) {
    errores.ciudad = `La ciudad no puede exceder los ${MAX_CIUDAD} caracteres`;
  }
  return errores;
}
