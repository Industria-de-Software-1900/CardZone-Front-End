import { HttpClient, NetworkError } from "../../../core/http/HttpClient";
import { fail, ok, type Result } from "../../../core/result/Result";
import type {
  AnuncioPortada,
  CategoriaPortada,
} from "../domain/entities/Portada";
import type { PortadaFallo } from "../domain/errors/PortadaFallo";
import type { PortadaRepository } from "../domain/repositories/PortadaRepository";
import { aAnunciosPortada, aCategoriasPortada } from "./mappers/portadaMapper";

export const RUTA_CATALOGOS = "/api/v1/catalogos";
export const RUTA_BUSQUEDA = "/api/v1/publicaciones/buscar";

export class HttpPortadaRepository implements PortadaRepository {
  constructor(private readonly http: HttpClient) {}

  obtenerCategorias(): Promise<Result<CategoriaPortada[], PortadaFallo>> {
    return this.leer(RUTA_CATALOGOS, aCategoriasPortada);
  }

  obtenerRecientes(
    categoriaId: number,
    limite: number,
  ): Promise<Result<AnuncioPortada[], PortadaFallo>> {
    return this.leer(
      `${RUTA_BUSQUEDA}?Categoria=${categoriaId}&Orden=fecha&Pagina=1&Tamano=${limite}`,
      aAnunciosPortada,
    );
  }

  private async leer<T>(
    path: string,
    mapear: (data: unknown) => T,
  ): Promise<Result<T, PortadaFallo>> {
    try {
      const { status, data } = await this.http.send({ method: "GET", path });
      return status === 200 ? ok(mapear(data)) : fail({ tipo: "servidor" });
    } catch (error) {
      return fail(
        error instanceof NetworkError ? { tipo: "red" } : { tipo: "servidor" },
      );
    }
  }
}
