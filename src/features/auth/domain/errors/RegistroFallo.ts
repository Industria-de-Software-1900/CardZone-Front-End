import type { ErroresRegistro } from "../entities/Registro";

/** Formas esperadas en que puede fallar un registro. La UI decide cómo mostrarlas. */
export type RegistroFallo =
  | { tipo: "validacion"; errores: ErroresRegistro }
  | { tipo: "conflicto"; errores: ErroresRegistro; mensaje?: string }
  | { tipo: "limite" }
  | { tipo: "red" }
  | { tipo: "servidor" }
  | { tipo: "inesperado" };
