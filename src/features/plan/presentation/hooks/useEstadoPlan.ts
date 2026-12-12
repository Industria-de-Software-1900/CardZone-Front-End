import { useCallback } from "react";
import { useConsulta } from "../../../../core/hooks/useConsulta";
import type { ObtenerEstadoPlan } from "../../application/ObtenerEstadoPlan";

/** ViewModel del aviso de plan: carga el cupo de publicaciones. */
export function useEstadoPlan(obtenerEstadoPlan: ObtenerEstadoPlan) {
  return useConsulta(
    useCallback(() => obtenerEstadoPlan.ejecutar(), [obtenerEstadoPlan]),
  );
}
