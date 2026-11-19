import { HttpClient, NetworkError } from "../../../core/http/HttpClient";
import { fail, ok, Result } from "../../../core/result/Result";
import type { CuentaCreada, NuevaCuenta } from "../domain/entities/Registro";
import type { RegistroFallo } from "../domain/errors/RegistroFallo";
import type { CuentaRepository } from "../domain/repositories/CuentaRepository";
import {
  aCuentaCreada,
  aRegistroRequest,
  detalleDeProblema,
  erroresDeConflicto,
  erroresDeProblema,
} from "./mappers/registroMapper";

const RUTA_REGISTRO = "/api/v1/auth/registro";

/** Adaptador: traduce los códigos HTTP del back a fallos del dominio. */
export class HttpCuentaRepository implements CuentaRepository {
  constructor(private readonly http: HttpClient) {}

  async registrar(
    cuenta: NuevaCuenta,
  ): Promise<Result<CuentaCreada, RegistroFallo>> {
    try {
      const { status, data } = await this.http.send({
        method: "POST",
        path: RUTA_REGISTRO,
        body: aRegistroRequest(cuenta),
      });

      if (status >= 200 && status < 300) {
        const creada = aCuentaCreada(data);
        return creada ? ok(creada) : fail({ tipo: "inesperado" });
      }
      if (status === 400 || status === 422) {
        const errores = erroresDeProblema(data);
        return Object.keys(errores).length > 0
          ? fail({ tipo: "validacion", errores })
          : fail({ tipo: "inesperado" });
      }
      if (status === 409) {
        return fail({
          tipo: "conflicto",
          errores: erroresDeConflicto(data),
          mensaje: detalleDeProblema(data),
        });
      }
      if (status === 429) return fail({ tipo: "limite" });
      if (status >= 500) return fail({ tipo: "servidor" });
      return fail({ tipo: "inesperado" });
    } catch (error) {
      return fail(
        error instanceof NetworkError
          ? { tipo: "red" }
          : { tipo: "inesperado" },
      );
    }
  }
}
