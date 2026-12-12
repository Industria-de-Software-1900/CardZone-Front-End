import { HttpClient, NetworkError } from "../../../core/http/HttpClient";
import { fail, ok, type Result } from "../../../core/result/Result";
import type { EstadoPlan } from "../domain/entities/EstadoPlan";
import type { PlanFallo } from "../domain/errors/PlanFallo";
import type { PlanRepository } from "../domain/repositories/PlanRepository";
import { aEstadoPlan } from "./mappers/estadoPlanMapper";

export const RUTA_MI_CUENTA = "/api/v1/usuarios/me";

export class HttpPlanRepository implements PlanRepository {
  constructor(private readonly http: HttpClient) {}

  async obtenerEstado(): Promise<Result<EstadoPlan, PlanFallo>> {
    try {
      const { status, data } = await this.http.send({
        method: "GET",
        path: RUTA_MI_CUENTA,
      });
      if (status === 200) {
        const estado = aEstadoPlan(data);
        return estado ? ok(estado) : fail({ tipo: "servidor" });
      }
      return fail(
        status === 401 || status === 403
          ? { tipo: "noAutorizado" }
          : { tipo: "servidor" },
      );
    } catch (error) {
      return fail(
        error instanceof NetworkError ? { tipo: "red" } : { tipo: "servidor" },
      );
    }
  }
}
