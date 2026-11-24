import { HttpClient, NetworkError } from "../../../core/http/HttpClient";
import { fail, ok, Result } from "../../../core/result/Result";
import type {
  CredencialesLogin,
  SesionAutenticada,
} from "../domain/entities/Login";
import type { CuentaCreada, NuevaCuenta } from "../domain/entities/Registro";
import type { LoginFallo } from "../domain/errors/LoginFallo";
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
const RUTA_LOGIN = "/api/v1/auth/login";

function extraerSesion(data: unknown): SesionAutenticada | null {
  if (!data || typeof data !== "object") return null;
  const obj = data as Record<string, unknown>;
  const payload =
    obj.data && typeof obj.data === "object"
      ? (obj.data as Record<string, unknown>)
      : obj;

  const token =
    typeof payload.token === "string"
      ? payload.token
      : typeof payload.accessToken === "string"
        ? payload.accessToken
        : null;

  if (!token) return null;

  const refreshToken =
    typeof payload.refreshToken === "string"
      ? payload.refreshToken
      : typeof payload.refresh_token === "string"
        ? payload.refresh_token
        : undefined;

  return {
    token,
    refreshToken,
    usuario: typeof payload.usuario === "string" ? payload.usuario : undefined,
    correo: typeof payload.correo === "string" ? payload.correo : undefined,
  };
}

function formatearSegundos(segundos: number): string {
  if (segundos >= 60 && segundos % 60 === 0) {
    const mins = segundos / 60;
    return mins === 1 ? "1 minuto" : `${mins} minutos`;
  }
  return segundos === 1 ? "1 segundo" : `${segundos} segundos`;
}

function extraerTiempoEspera(
  data: unknown,
  headers?: Record<string, string>,
): string | undefined {
  const retryHeader = headers?.["retry-after"];
  if (retryHeader) {
    const num = Number(retryHeader);
    if (!Number.isNaN(num) && num > 0) return formatearSegundos(num);
    return retryHeader;
  }

  if (!data || typeof data !== "object") return undefined;
  const obj = data as Record<string, unknown>;

  if (typeof obj.tiempoEspera === "string" && obj.tiempoEspera.trim()) {
    return obj.tiempoEspera.trim();
  }
  if (typeof obj.minutosRestantes === "number" && obj.minutosRestantes > 0) {
    return obj.minutosRestantes === 1
      ? "1 minuto"
      : `${obj.minutosRestantes} minutos`;
  }
  const segundos =
    typeof obj.segundosRestantes === "number"
      ? obj.segundosRestantes
      : typeof obj.retryAfter === "number"
        ? obj.retryAfter
        : undefined;

  if (segundos && segundos > 0) return formatearSegundos(segundos);
  return undefined;
}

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

  async iniciarSesion(
    credenciales: CredencialesLogin,
  ): Promise<Result<SesionAutenticada, LoginFallo>> {
    try {
      const { status, data, headers } = await this.http.send({
        method: "POST",
        path: RUTA_LOGIN,
        body: {
          identificador: credenciales.identificador,
          correo: credenciales.identificador,
          contrasena: credenciales.contrasena,
        },
      });

      if (status >= 200 && status < 300) {
        const sesion = extraerSesion(data);
        return sesion ? ok(sesion) : fail({ tipo: "inesperado" });
      }
      if (status === 400 || status === 422) {
        return fail({
          tipo: "validacion",
          errores: {
            identificador: "Verifique el formato de sus credenciales.",
          },
        });
      }
      if (status === 401) {
        return fail({ tipo: "credencialesInvalidas" });
      }
      if (status === 403 || status === 423) {
        return fail({
          tipo: "cuentaBloqueada",
          tiempoEspera: extraerTiempoEspera(data, headers),
          mensaje: detalleDeProblema(data),
        });
      }
      if (status === 429) {
        return fail({
          tipo: "limite",
          tiempoEspera: extraerTiempoEspera(data, headers),
        });
      }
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
