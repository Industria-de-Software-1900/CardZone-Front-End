import { HttpClient, NetworkError } from "../../../core/http/HttpClient";
import { fail, ok, type Result } from "../../../core/result/Result";
import type {
  AlertaBusqueda,
  NuevaAlerta,
  OpcionesAlerta,
} from "../domain/entities/Alerta";
import type { AlertasFallo } from "../domain/errors/AlertasFallo";
import type {
  AlertasRepository,
  OpcionesAlertaRepository,
} from "../domain/repositories/AlertasRepository";
import {
  aAlerta,
  aAlertas,
  aErroresDeAlerta,
  aOpcionesAlerta,
  mensajeDeProblema,
} from "./mappers/alertasMapper";

export const RUTA_ALERTAS = "/api/v1/alertas";
export const RUTA_CATALOGOS = "/api/v1/catalogos";

const LIMITE_POR_DEFECTO =
  "Ya tiene el máximo de 10 alertas activas. Pause o elimine una para continuar.";

function falloDeEstado(status: number, data: unknown): AlertasFallo {
  switch (status) {
    case 400: {
      const errores = aErroresDeAlerta(data);
      return Object.keys(errores).length > 0
        ? { tipo: "validacion", errores }
        : { tipo: "servidor" };
    }
    case 401:
      return { tipo: "sesion" };
    case 404:
      return { tipo: "noEncontrada" };
    case 422:
      return {
        tipo: "limite",
        mensaje: mensajeDeProblema(data, LIMITE_POR_DEFECTO),
      };
    default:
      return { tipo: "servidor" };
  }
}

const falloDeExcepcion = (error: unknown): AlertasFallo =>
  error instanceof NetworkError ? { tipo: "red" } : { tipo: "servidor" };

export class HttpAlertasRepository implements AlertasRepository {
  constructor(private readonly http: HttpClient) {}

  async listar(): Promise<Result<AlertaBusqueda[], AlertasFallo>> {
    try {
      const { status, data } = await this.http.send({
        method: "GET",
        path: RUTA_ALERTAS,
      });
      if (status === 200) {
        const alertas = aAlertas(data);
        return alertas ? ok(alertas) : fail({ tipo: "servidor" });
      }
      return fail(falloDeEstado(status, data));
    } catch (error) {
      return fail(falloDeExcepcion(error));
    }
  }

  async crear(
    alerta: NuevaAlerta,
  ): Promise<Result<AlertaBusqueda, AlertasFallo>> {
    return this.conAlerta(
      {
        method: "POST",
        path: RUTA_ALERTAS,
        body: alerta,
      },
      [200, 201],
    );
  }

  cambiarEstado(id: string, activa: boolean) {
    return this.conAlerta(
      {
        method: "PATCH",
        path: `${RUTA_ALERTAS}/${encodeURIComponent(id)}`,
        body: { activa },
      },
      [200],
    );
  }

  async eliminar(id: string): Promise<Result<void, AlertasFallo>> {
    try {
      const { status, data } = await this.http.send({
        method: "DELETE",
        path: `${RUTA_ALERTAS}/${encodeURIComponent(id)}`,
      });
      return status === 204 || status === 200
        ? ok(undefined)
        : fail(falloDeEstado(status, data));
    } catch (error) {
      return fail(falloDeExcepcion(error));
    }
  }

  private async conAlerta(
    request: Parameters<HttpClient["send"]>[0],
    exitosos: number[],
  ): Promise<Result<AlertaBusqueda, AlertasFallo>> {
    try {
      const { status, data } = await this.http.send(request);
      if (exitosos.includes(status)) {
        const alerta = aAlerta(data);
        return alerta ? ok(alerta) : fail({ tipo: "servidor" });
      }
      return fail(falloDeEstado(status, data));
    } catch (error) {
      return fail(falloDeExcepcion(error));
    }
  }
}

export class HttpOpcionesAlertaRepository implements OpcionesAlertaRepository {
  constructor(private readonly http: HttpClient) {}

  async obtener(): Promise<Result<OpcionesAlerta, AlertasFallo>> {
    try {
      const { status, data } = await this.http.send({
        method: "GET",
        path: RUTA_CATALOGOS,
      });
      if (status === 200) {
        const opciones = aOpcionesAlerta(data);
        return opciones ? ok(opciones) : fail({ tipo: "servidor" });
      }
      return fail(falloDeEstado(status, data));
    } catch (error) {
      return fail(falloDeExcepcion(error));
    }
  }
}
