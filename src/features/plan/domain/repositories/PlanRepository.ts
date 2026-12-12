import type { Result } from "../../../../core/result/Result";
import type { EstadoPlan } from "../entities/EstadoPlan";
import type { PlanFallo } from "../errors/PlanFallo";

/** Puerto de acceso al cupo de publicaciones de la cuenta (DIP). */
export interface PlanRepository {
  obtenerEstado(): Promise<Result<EstadoPlan, PlanFallo>>;
}
