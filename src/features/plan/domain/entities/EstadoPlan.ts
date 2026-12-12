/**
 * Cupo de publicaciones activas de la cuenta (`GET /api/v1/usuarios/me`).
 * `restantes` es `null` cuando el plan no tiene límite.
 */
export interface EstadoPlan {
  activas: number;
  restantes: number | null;
}
