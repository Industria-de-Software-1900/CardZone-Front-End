import {
  HttpClient,
  NetworkError,
  type HttpRequest,
} from "../../../core/http/HttpClient";
import { mensajeDelServidor } from "../../../core/http/problemDetails";
import { fail, ok, type Result } from "../../../core/result/Result";
import {
  aVerificacionArticulo,
  type VerificacionArticulo,
} from "../../../core/verificacion/estadoVerificacion";
import type { ReporteVerificacion } from "../domain/entities/SolicitudVerificacion";
import type {
  VerificacionFallo,
  VerificacionRepository,
} from "../domain/repositories/VerificacionRepository";
import {
  aPaginaSolicitudes,
  aSolicitudVerificacion,
} from "./mappers/verificacionMapper";

const id = (v: string) => encodeURIComponent(v);

/**
 * Contrato de HU-04.2 (VerificacionesController y POST publicaciones/{id}/verificacion).
 * Si cambia, ajustar solo aquí y en verificacionMapper.
 */
export const RUTAS_VERIFICACION = {
  solicitar: (publicacionId: string) =>
    `/api/v1/publicaciones/${id(publicacionId)}/verificacion`,
  pendientes: "/api/v1/verificaciones/pendientes",
  solicitud: (solicitudId: string) =>
    `/api/v1/verificaciones/${id(solicitudId)}`,
  reporte: (solicitudId: string) =>
    `/api/v1/verificaciones/${id(solicitudId)}/reporte`,
} as const;

export class HttpVerificacionRepository implements VerificacionRepository {
  constructor(private readonly http: HttpClient) {}

  solicitar(publicacionId: string) {
    return this.enviar<VerificacionArticulo>(
      { method: "POST", path: RUTAS_VERIFICACION.solicitar(publicacionId) },
      // Si el backend no devuelve cuerpo, la solicitud queda Pendiente.
      (data) =>
        aVerificacionArticulo(data, (data as { estado?: unknown })?.estado) ?? {
          estado: "Pendiente",
          motivo: null,
        },
    );
  }

  listarPendientes(pagina: number, tamano: number) {
    return this.enviar(
      {
        method: "GET",
        path: `${RUTAS_VERIFICACION.pendientes}?pagina=${pagina}&tamano=${tamano}`,
      },
      aPaginaSolicitudes,
    );
  }

  obtener(solicitudId: string) {
    return this.enviar(
      { method: "GET", path: RUTAS_VERIFICACION.solicitud(solicitudId) },
      aSolicitudVerificacion,
    );
  }

  enviarReporte(solicitudId: string, reporte: ReporteVerificacion) {
    return this.enviar(
      {
        method: "POST",
        path: RUTAS_VERIFICACION.reporte(solicitudId),
        body: reporte,
      },
      () => undefined,
    );
  }

  private async enviar<T>(
    request: HttpRequest,
    mapear: (data: unknown) => T | null,
  ): Promise<Result<T, VerificacionFallo>> {
    try {
      const { status, data } = await this.http.send(request);
      if (status >= 200 && status < 300) {
        const valor = mapear(data);
        return valor === null ? fail({ tipo: "servidor" }) : ok(valor);
      }
      if (status === 401) return fail({ tipo: "sesion" });
      if (status === 403) return fail({ tipo: "sin-permiso" });
      if (status === 404) return fail({ tipo: "no-encontrada" });
      if ([400, 409, 422].includes(status)) {
        return fail({
          tipo: "rechazado",
          mensaje:
            mensajeDelServidor(data) ??
            (status === 409
              ? "La verificación ya está en curso."
              : "No se pudo completar la solicitud."),
        });
      }
      return fail({ tipo: "servidor" });
    } catch (error) {
      return fail({ tipo: error instanceof NetworkError ? "red" : "servidor" });
    }
  }
}
