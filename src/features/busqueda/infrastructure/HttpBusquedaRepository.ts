import { HttpClient, NetworkError } from "../../../core/http/HttpClient";
import { fail, ok, type Result } from "../../../core/result/Result";
import type { FiltrosBusqueda } from "../domain/entities/FiltrosBusqueda";
import type { PaginaResultados } from "../domain/entities/ResultadoBusqueda";
import type { BusquedaFallo } from "../domain/errors/BusquedaFallo";
import type { BusquedaRepository } from "../domain/repositories/BusquedaRepository";
import type { PaginaResultadosDto } from "./dto/BusquedaDto";
import { aPaginaResultados, aQueryBusqueda } from "./mappers/busquedaMapper";

export const RUTA_BUSQUEDA = "/api/v1/publicaciones/buscar";

interface ProblemaBusqueda {
  errors?: Record<string, unknown>;
}

function primerMensaje(data: ProblemaBusqueda | undefined): string {
  for (const mensajes of Object.values(data?.errors ?? {})) {
    if (Array.isArray(mensajes)) {
      const primero = mensajes.find(
        (m): m is string => typeof m === "string" && m !== "",
      );
      if (primero) return primero;
    }
  }
  return "Revise el texto de búsqueda e intente de nuevo.";
}

export class HttpBusquedaRepository implements BusquedaRepository {
  constructor(private readonly http: HttpClient) {}

  async buscar(
    filtros: FiltrosBusqueda,
  ): Promise<Result<PaginaResultados, BusquedaFallo>> {
    try {
      const { status, data } = await this.http.send<
        PaginaResultadosDto & ProblemaBusqueda
      >({
        method: "GET",
        path: `${RUTA_BUSQUEDA}?${aQueryBusqueda(filtros)}`,
      });

      if (status === 200 && data) return ok(aPaginaResultados(data));
      if (status === 400) {
        return fail({ tipo: "validacion", mensaje: primerMensaje(data) });
      }
      return fail({ tipo: "servidor" });
    } catch (error) {
      return fail(
        error instanceof NetworkError ? { tipo: "red" } : { tipo: "servidor" },
      );
    }
  }
}
