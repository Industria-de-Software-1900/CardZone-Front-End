import type { Result } from "../../../core/result/Result";
import type { EstadoPlan } from "../domain/entities/EstadoPlan";
import type { PlanFallo } from "../domain/errors/PlanFallo";
import type { PlanRepository } from "../domain/repositories/PlanRepository";

/** Caso de uso: cuántas publicaciones activas tiene el vendedor y cuántas le quedan. */
export class ObtenerEstadoPlan {
  constructor(private readonly repository: PlanRepository) {}

  ejecutar(): Promise<Result<EstadoPlan, PlanFallo>> {
    return this.repository.obtenerEstado();
  }
}
