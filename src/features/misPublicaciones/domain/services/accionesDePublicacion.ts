import type { EstadoPublicacion } from "../entities/MiPublicacion";

export interface AccionesDePublicacion {
  editar: boolean;
  pausar: boolean;
  reactivar: boolean;
  eliminar: boolean;
}

/**
 * Qué puede hacer el vendedor según el estado. En negociación o vendida el backend
 * rechaza los cambios (409), así que no se ofrecen.
 */
export function accionesDePublicacion(
  estado: EstadoPublicacion,
): AccionesDePublicacion {
  const modificable = estado === "Activa" || estado === "Pausada";
  return {
    editar: modificable,
    eliminar: modificable,
    pausar: estado === "Activa",
    reactivar: estado === "Pausada",
  };
}
