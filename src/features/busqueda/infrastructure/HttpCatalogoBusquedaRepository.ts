import { HttpClient, NetworkError } from "../../../core/http/HttpClient";
import { fail, ok, type Result } from "../../../core/result/Result";
import type { CatalogosBusqueda } from "../domain/entities/CatalogosBusqueda";
import type { BusquedaFallo } from "../domain/errors/BusquedaFallo";
import type { CatalogoBusquedaRepository } from "../domain/repositories/CatalogoBusquedaRepository";
import {
  aCatalogosBusqueda,
  aCiudades,
} from "./mappers/catalogosBusquedaMapper";

export const RUTA_CATALOGOS = "/api/v1/catalogos";
export const RUTA_CIUDADES = "/api/v1/catalogos/ciudades";

export class HttpCatalogoBusquedaRepository implements CatalogoBusquedaRepository {
  constructor(private readonly http: HttpClient) {}

  async obtener(): Promise<Result<CatalogosBusqueda, BusquedaFallo>> {
    try {
      const [catalogos, ciudades] = await Promise.all([
        this.http.send({ method: "GET", path: RUTA_CATALOGOS }),
        this.http.send({ method: "GET", path: RUTA_CIUDADES }),
      ]);
      const base =
        catalogos.status === 200
          ? aCatalogosBusqueda(catalogos.data)
          : undefined;
      if (!base) return fail({ tipo: "servidor" });
      return ok({
        ...base,
        ciudades: ciudades.status === 200 ? aCiudades(ciudades.data) : [],
      });
    } catch (error) {
      return fail(
        error instanceof NetworkError ? { tipo: "red" } : { tipo: "servidor" },
      );
    }
  }
}
