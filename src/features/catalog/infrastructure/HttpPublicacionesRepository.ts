import { HttpClient, NetworkError } from "../../../core/http/HttpClient";
import { fail, ok, type Result } from "../../../core/result/Result";
import {
  aQueryBusqueda,
  type FiltrosBusqueda,
} from "../domain/entities/FiltrosBusqueda";
import type {
  ConsultaFallo,
  PublicacionesRepository,
} from "../domain/repositories/PublicacionesRepository";
import {
  aDetalle,
  aOpcionesFiltro,
  aPaginaResultados,
  aPortada,
  aSimilares,
} from "./mappers/publicacionesMapper";

export const RUTAS_CATALOGO = {
  portada: "/api/v1/explorar",
  buscar: "/api/v1/publicaciones/buscar",
  detalle: (id: string) => `/api/v1/publicaciones/${encodeURIComponent(id)}`,
  similares: (id: string) =>
    `/api/v1/publicaciones/${encodeURIComponent(id)}/similares`,
  catalogos: "/api/v1/catalogos",
} as const;

export class HttpPublicacionesRepository implements PublicacionesRepository {
  constructor(private readonly http: HttpClient) {}

  obtenerPortada() {
    return this.get(RUTAS_CATALOGO.portada, aPortada);
  }

  buscar(filtros: FiltrosBusqueda, pagina: number, tamano: number) {
    return this.get(
      `${RUTAS_CATALOGO.buscar}?${aQueryBusqueda(filtros, pagina, tamano)}`,
      aPaginaResultados,
    );
  }

  obtenerDetalle(id: string) {
    return this.get(RUTAS_CATALOGO.detalle(id), aDetalle);
  }

  obtenerSimilares(id: string) {
    return this.get(RUTAS_CATALOGO.similares(id), aSimilares);
  }

  obtenerOpcionesFiltro() {
    return this.get(RUTAS_CATALOGO.catalogos, aOpcionesFiltro);
  }

  private async get<T>(
    path: string,
    mapear: (data: unknown) => T | null,
  ): Promise<Result<T, ConsultaFallo>> {
    try {
      const { status, data } = await this.http.send({ method: "GET", path });
      if (status === 404) return fail("no-encontrada");
      if (status !== 200) return fail("servidor");
      const valor = mapear(data);
      return valor === null ? fail("servidor") : ok(valor);
    } catch (error) {
      return fail(error instanceof NetworkError ? "red" : "servidor");
    }
  }
}
