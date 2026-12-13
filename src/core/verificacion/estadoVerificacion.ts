/** Estado de la verificación de un artículo (HU-04.2). */
export const ESTADOS_VERIFICACION = [
  "Pendiente",
  "Verificada",
  "Rechazada",
] as const;

export type EstadoVerificacion = (typeof ESTADOS_VERIFICACION)[number];

export interface VerificacionArticulo {
  estado: EstadoVerificacion;
  /** Motivo del rechazo, si el verificador lo dio. */
  motivo: string | null;
}

export const esEstadoVerificacion = (v: unknown): v is EstadoVerificacion =>
  typeof v === "string" &&
  (ESTADOS_VERIFICACION as readonly string[]).includes(v);

/**
 * Lee `verificacion: { estado, motivo }` o `estadoVerificacion` (tolerante
 * mientras [BE] HU-04.2 no publique el contrato). null si no hay solicitud.
 */
export function aVerificacionArticulo(
  verificacion: unknown,
  estadoSuelto?: unknown,
): VerificacionArticulo | null {
  const obj =
    typeof verificacion === "object" && verificacion !== null
      ? (verificacion as Record<string, unknown>)
      : null;
  const estado = obj?.estado ?? estadoSuelto;
  if (!esEstadoVerificacion(estado)) return null;
  const motivo = obj?.motivo ?? obj?.motivoRechazo;
  return {
    estado,
    motivo: typeof motivo === "string" && motivo.trim() ? motivo : null,
  };
}

/** Rol con acceso a la pantalla del verificador. */
export const ROL_VERIFICADOR = "Verificador";

export const esVerificador = (roles: readonly string[] | undefined) =>
  (roles ?? []).some((r) => r.toLowerCase() === ROL_VERIFICADOR.toLowerCase());

/** Roles del panel de administración (política SoloAdmin del backend). */
export const ROLES_ADMINISTRADOR = ["Administrador", "Super_Administrador"];

export const esAdministrador = (roles: readonly string[] | undefined) =>
  (roles ?? []).some((r) =>
    ROLES_ADMINISTRADOR.some((a) => a.toLowerCase() === r.toLowerCase()),
  );
