import { HttpClient, NetworkError } from "../../../core/http/HttpClient";
import { fail, ok, type Result } from "../../../core/result/Result";
import type { PaginaDeseos } from "../domain/entities/Deseo";
import type { DeseosFallo } from "../domain/errors/DeseosFallo";
import type { DeseosRepository } from "../domain/repositories/DeseosRepository";
import { aPaginaDeseos } from "./mappers/deseosMapper";

export const RUTA_DESEOS = "/api/v1/deseos";

function falloDeEstado(status: number): DeseosFallo {
  if (status === 401) return { tipo: "sesion" };
  if (status === 404) return { tipo: "noEncontrada" };
  return { tipo: "servidor" };
}

const falloDeExcepcion = (error: unknown): DeseosFallo =>
  error instanceof NetworkError ? { tipo: "red" } : { tipo: "servidor" };

export class HttpDeseosRepository implements DeseosRepository {
  constructor(private readonly http: HttpClient) {}

  async listar(
    pagina: number,
    tamanoPagina: number,
  ): Promise<Result<PaginaDeseos, DeseosFallo>> {
    try {
      const { status, data } = await this.http.send({
        method: "GET",
        path: `${RUTA_DESEOS}?Pagina=${pagina}&TamanoPagina=${tamanoPagina}`,
      });
      if (status === 200) {
        const resultado = aPaginaDeseos(data);
        return resultado ? ok(resultado) : fail({ tipo: "servidor" });
      }
      return fail(falloDeEstado(status));
    } catch (error) {
      return fail(falloDeExcepcion(error));
    }
  }

  agregar(publicacionId: string) {
    return this.comando("PUT", publicacionId);
  }

  quitar(publicacionId: string) {
    return this.comando("DELETE", publicacionId);
  }

  private async comando(
    method: "PUT" | "DELETE",
    publicacionId: string,
  ): Promise<Result<void, DeseosFallo>> {
    try {
      const { status } = await this.http.send({
        method,
        path: `${RUTA_DESEOS}/${encodeURIComponent(publicacionId)}`,
      });
      return status === 204 || status === 200
        ? ok(undefined)
        : fail(falloDeEstado(status));
    } catch (error) {
      return fail(falloDeExcepcion(error));
    }
  }
}
