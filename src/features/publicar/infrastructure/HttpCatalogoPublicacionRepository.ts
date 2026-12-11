import { HttpClient, NetworkError } from "../../../core/http/HttpClient";
import { fail, ok, Result } from "../../../core/result/Result";
import type { CatalogosPublicacion } from "../domain/entities/CatalogosPublicacion";
import type {
  CatalogosFallo,
  CatalogoPublicacionRepository,
} from "../domain/repositories/CatalogoPublicacionRepository";
import { aCatalogosPublicacion } from "./mappers/catalogosMapper";

export const RUTA_CATALOGOS = "/api/v1/catalogos";

export class HttpCatalogoPublicacionRepository implements CatalogoPublicacionRepository {
  constructor(private readonly http: HttpClient) {}

  async obtenerCatalogos(): Promise<
    Result<CatalogosPublicacion, CatalogosFallo>
  > {
    try {
      const { status, data } = await this.http.send({
        method: "GET",
        path: RUTA_CATALOGOS,
      });
      if (status === 200) {
        const catalogos = aCatalogosPublicacion(data);
        return catalogos ? ok(catalogos) : fail("servidor");
      }
      return fail("servidor");
    } catch (error) {
      return fail(error instanceof NetworkError ? "red" : "servidor");
    }
  }
}
