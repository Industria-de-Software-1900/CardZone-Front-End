import { HttpClient, NetworkError } from "../../../core/http/HttpClient";
import { fail, ok, Result } from "../../../core/result/Result";
import type { Ciudad } from "../domain/entities/Ciudad";
import type {
  CiudadesFallo,
  CiudadRepository,
} from "../domain/repositories/CiudadRepository";
import { aCiudades } from "./mappers/registroMapper";

/** PENDIENTE EN EL BACK: confirmar esta ruta (HU-01.1 exige que la ciudad se elija de una lista). */
const RUTA_CIUDADES = "/api/v1/catalogos/ciudades";

export class HttpCiudadRepository implements CiudadRepository {
  constructor(private readonly http: HttpClient) {}

  async listar(): Promise<Result<Ciudad[], CiudadesFallo>> {
    try {
      const { status, data } = await this.http.send({
        method: "GET",
        path: RUTA_CIUDADES,
      });
      if (status === 200) {
        const ciudades = aCiudades(data);
        return ciudades.length > 0 ? ok(ciudades) : fail("servidor");
      }
      return fail("servidor");
    } catch (error) {
      return fail(error instanceof NetworkError ? "red" : "servidor");
    }
  }
}
