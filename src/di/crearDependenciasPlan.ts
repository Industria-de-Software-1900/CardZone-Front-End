import type { HttpClient } from "../core/http/HttpClient";
import { ObtenerEstadoPlan } from "../features/plan/application/ObtenerEstadoPlan";
import { HttpPlanRepository } from "../features/plan/infrastructure/HttpPlanRepository";
import type { DependenciasPlan } from "../features/plan/presentation/DependenciasPlan";

/** Raíz de composición (IoC) para el aviso de plan. */
export function crearDependenciasPlan(http: HttpClient): DependenciasPlan {
  return {
    obtenerEstadoPlan: new ObtenerEstadoPlan(new HttpPlanRepository(http)),
  };
}
