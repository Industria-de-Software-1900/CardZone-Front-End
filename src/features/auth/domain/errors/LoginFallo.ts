import type { ErroresLogin } from "../entities/Login";

export type LoginFallo =
  | { tipo: "validacion"; errores: ErroresLogin }
  | { tipo: "credencialesInvalidas" }
  | { tipo: "cuentaBloqueada"; tiempoEspera?: string; mensaje?: string }
  | { tipo: "limite"; tiempoEspera?: string }
  | { tipo: "red" }
  | { tipo: "servidor" }
  | { tipo: "inesperado" };
