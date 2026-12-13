import { HttpClient, NetworkError } from "../../../core/http/HttpClient";
import { fail, ok, type Result } from "../../../core/result/Result";
import type {
  PaginaNotificaciones,
  PreferenciaNotificacion,
} from "../domain/entities/Notificacion";
import type { NotificacionesFallo } from "../domain/errors/NotificacionesFallo";
import type { NotificacionesRepository } from "../domain/repositories/NotificacionesRepository";
import {
  aCantidadNoLeidas,
  aPaginaNotificaciones,
  aPreferencias,
  mensajeDeProblema,
} from "./mappers/notificacionesMapper";

export const RUTA_NOTIFICACIONES = "/api/v1/notificaciones";

function falloDeEstado(status: number, data: unknown): NotificacionesFallo {
  if (status === 401) return { tipo: "sesion" };
  if (status === 404) return { tipo: "noEncontrada" };
  if (status === 422) {
    return {
      tipo: "obligatoria",
      mensaje: mensajeDeProblema(
        data,
        "Este aviso es obligatorio y no se puede desactivar.",
      ),
    };
  }
  return { tipo: "servidor" };
}

const falloDeExcepcion = (error: unknown): NotificacionesFallo =>
  error instanceof NetworkError ? { tipo: "red" } : { tipo: "servidor" };

export class HttpNotificacionesRepository implements NotificacionesRepository {
  constructor(private readonly http: HttpClient) {}

  async listar(
    pagina: number,
    tamanoPagina: number,
  ): Promise<Result<PaginaNotificaciones, NotificacionesFallo>> {
    return this.leer(
      `${RUTA_NOTIFICACIONES}?Pagina=${pagina}&TamanoPagina=${tamanoPagina}`,
      aPaginaNotificaciones,
    );
  }

  contarNoLeidas() {
    return this.leer(`${RUTA_NOTIFICACIONES}/no-leidas`, aCantidadNoLeidas);
  }

  preferencias() {
    return this.leer(`${RUTA_NOTIFICACIONES}/preferencias`, aPreferencias);
  }

  marcarLeida(id: string) {
    return this.comando(
      "POST",
      `${RUTA_NOTIFICACIONES}/${encodeURIComponent(id)}/leida`,
    );
  }

  leerTodas() {
    return this.comando("POST", `${RUTA_NOTIFICACIONES}/leer-todas`);
  }

  async actualizarPreferencias(
    cambios: PreferenciaNotificacion[],
  ): Promise<Result<PreferenciaNotificacion[], NotificacionesFallo>> {
    try {
      const { status, data } = await this.http.send({
        method: "PUT",
        path: `${RUTA_NOTIFICACIONES}/preferencias`,
        body: {
          preferencias: cambios.map((p) => ({
            tipo: p.tipo,
            app: p.app,
            correo: p.correo,
            push: p.push,
          })),
        },
      });
      if (status === 200) {
        const lista = aPreferencias(data);
        return lista ? ok(lista) : fail({ tipo: "servidor" });
      }
      return fail(falloDeEstado(status, data));
    } catch (error) {
      return fail(falloDeExcepcion(error));
    }
  }

  private async leer<T>(
    path: string,
    mapear: (data: unknown) => T | null,
  ): Promise<Result<T, NotificacionesFallo>> {
    try {
      const { status, data } = await this.http.send({ method: "GET", path });
      if (status === 200) {
        const valor = mapear(data);
        return valor === null ? fail({ tipo: "servidor" }) : ok(valor);
      }
      return fail(falloDeEstado(status, data));
    } catch (error) {
      return fail(falloDeExcepcion(error));
    }
  }

  private async comando(
    method: "POST",
    path: string,
  ): Promise<Result<void, NotificacionesFallo>> {
    try {
      const { status, data } = await this.http.send({ method, path });
      return status === 204 || status === 200
        ? ok(undefined)
        : fail(falloDeEstado(status, data));
    } catch (error) {
      return fail(falloDeExcepcion(error));
    }
  }
}
