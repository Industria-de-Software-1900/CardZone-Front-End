import { HttpClient, NetworkError } from "../../../core/http/HttpClient";
import { fail, ok, type Result } from "../../../core/result/Result";
import type { ResumenVendedor } from "../domain/entities/ResumenVendedor";
import type { ResumenFallo } from "../domain/errors/ResumenFallo";
import type { ResumenVendedorRepository } from "../domain/repositories/ResumenVendedorRepository";
import { aResumenVendedor } from "./mappers/resumenVendedorMapper";

export const RUTA_RESUMEN = "/api/v1/vendedor/resumen";

export class HttpResumenVendedorRepository implements ResumenVendedorRepository {
  constructor(private readonly http: HttpClient) {}

  async obtener(): Promise<Result<ResumenVendedor, ResumenFallo>> {
    try {
      const { status, data } = await this.http.send({
        method: "GET",
        path: RUTA_RESUMEN,
      });
      if (status === 200) {
        const resumen = aResumenVendedor(data);
        return resumen ? ok(resumen) : fail({ tipo: "servidor" });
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
