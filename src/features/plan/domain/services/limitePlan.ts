import type { EstadoPlan } from "../entities/EstadoPlan";

/** Límite del plan Gratis cuando el servidor no lo indica (p. ej. al recibir un 422). */
export const LIMITE_PLAN_GRATIS = 2;

/** Hay límite solo si el servidor informa cuántas publicaciones quedan. */
export function tieneLimite(estado: EstadoPlan): boolean {
  return estado.restantes !== null;
}

export function limiteAlcanzado(estado: EstadoPlan): boolean {
  return estado.restantes !== null && estado.restantes <= 0;
}

/** Total de publicaciones activas que permite el plan (activas + restantes). */
export function limiteTotal(estado: EstadoPlan | null): number {
  return estado && estado.restantes !== null
    ? estado.activas + Math.max(estado.restantes, 0)
    : LIMITE_PLAN_GRATIS;
}

export function textoLimite(total: number): string {
  return `Hasta ${total} publicaciones activas`;
}

export function textoRestantes(restantes: number): string {
  if (restantes <= 0) return "Ya no le quedan publicaciones disponibles";
  return restantes === 1
    ? "Le queda 1 publicación"
    : `Le quedan ${restantes} publicaciones`;
}

export function tituloLimiteAlcanzado(total: number): string {
  return `El plan Gratis permite ${total} publicaciones activas`;
}
