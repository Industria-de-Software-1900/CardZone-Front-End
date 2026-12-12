import type { EstadoPlan } from "../../domain/entities/EstadoPlan";

const esEntero = (valor: unknown): valor is number =>
  typeof valor === "number" && Number.isInteger(valor) && valor >= 0;

/** `MiCuentaResponse` → dominio. Devuelve `null` si no trae `publicacionesActivas`. */
export function aEstadoPlan(data: unknown): EstadoPlan | null {
  if (typeof data !== "object" || data === null) return null;
  const cuenta = Object.fromEntries(Object.entries(data));
  if (!esEntero(cuenta.publicacionesActivas)) return null;
  return {
    activas: cuenta.publicacionesActivas,
    restantes: esEntero(cuenta.publicacionesActivasRestantes)
      ? cuenta.publicacionesActivasRestantes
      : null,
  };
}
