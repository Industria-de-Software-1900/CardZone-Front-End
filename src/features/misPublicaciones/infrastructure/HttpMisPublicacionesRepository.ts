import { HttpClient, NetworkError } from "../../../core/http/HttpClient";
import { fail, ok, type Result } from "../../../core/result/Result";
import type { PaginaMisPublicaciones } from "../domain/entities/MiPublicacion";
import type { MisPublicacionesFallo } from "../domain/errors/MisPublicacionesFallo";
import type {
  ConsultaMisPublicaciones,
  MisPublicacionesRepository,
} from "../domain/repositories/MisPublicacionesRepository";
import {
  aPaginaMisPublicaciones,
  mensajeDeProblema,
} from "./mappers/misPublicacionesMapper";

export const RUTA_MIS_PUBLICACIONES = "/api/v1/publicaciones";

const GENERICO = "No se pudo completar la acción. Intente de nuevo.";

type Comando = "pausar" | "reactivar" | "eliminar";

export class HttpMisPublicacionesRepository implements MisPublicacionesRepository {
  constructor(private readonly http: HttpClient) {}

  async listar(
    consulta: ConsultaMisPublicaciones,
  ): Promise<Result<PaginaMisPublicaciones, MisPublicacionesFallo>> {
    const parametros: string[] = [];
    if (consulta.estado) parametros.push(`Estado=${consulta.estado}`);
    parametros.push(`Pagina=${consulta.pagina}`);
    parametros.push(`TamanoPagina=${consulta.tamanoPagina}`);

    try {
      const { status, data } = await this.http.send({
        method: "GET",
        path: `${RUTA_MIS_PUBLICACIONES}/mias?${parametros.join("&")}`,
      });
      if (status === 200) {
        const pagina = aPaginaMisPublicaciones(data);
        return pagina ? ok(pagina) : fail({ tipo: "servidor" });
      }
      return fail(this.fallo(status, data));
    } catch (error) {
      return fail(this.falloDeExcepcion(error));
    }
  }

  pausar(id: string) {
    return this.comando("pausar", id);
  }

  reactivar(id: string) {
    return this.comando("reactivar", id);
  }

  eliminar(id: string) {
    return this.comando("eliminar", id);
  }

  private async comando(
    comando: Comando,
    id: string,
  ): Promise<Result<void, MisPublicacionesFallo>> {
    const base = `${RUTA_MIS_PUBLICACIONES}/${encodeURIComponent(id)}`;
    try {
      const { status, data } =
        comando === "eliminar"
          ? await this.http.send({ method: "DELETE", path: base })
          : await this.http.send({
              method: "POST",
              path: `${base}/${comando}`,
            });
      if (status === 204 || status === 200) return ok(undefined);
      return fail(this.fallo(status, data));
    } catch (error) {
      return fail(this.falloDeExcepcion(error));
    }
  }

  private fallo(status: number, data: unknown): MisPublicacionesFallo {
    switch (status) {
      case 401:
        return { tipo: "sesion" };
      case 403:
        return { tipo: "sinPermiso" };
      case 404:
        return { tipo: "noEncontrada" };
      case 409:
        return {
          tipo: "conflicto",
          mensaje: mensajeDeProblema(data, GENERICO),
        };
      case 422:
        return { tipo: "limite", mensaje: mensajeDeProblema(data, GENERICO) };
      default:
        return { tipo: "servidor" };
    }
  }

  private falloDeExcepcion(error: unknown): MisPublicacionesFallo {
    return error instanceof NetworkError
      ? { tipo: "red" }
      : { tipo: "servidor" };
  }
}
