import { formularioConArchivo } from "../../../core/http/formulario";
import {
  HttpClient,
  NetworkError,
  type HttpRequest,
} from "../../../core/http/HttpClient";
import { mensajeDelServidor } from "../../../core/http/problemDetails";
import { fail, ok, type Result } from "../../../core/result/Result";
import type {
  ArchivoComprobante,
  PagoPedido,
} from "../domain/entities/PagoPedido";
import type {
  PagoFallo,
  PagosRepository,
} from "../domain/repositories/PagosRepository";
import { aPagoPedido } from "./mappers/pagoMapper";

/**
 * Contrato supuesto de [BE] HU-10.1 (aún no está en el backend).
 * Todas las rutas responden el PagoPedidoDto actualizado.
 */
const base = (pedidoId: string) =>
  `/api/v1/pedidos/${encodeURIComponent(pedidoId)}`;

export const RUTAS_PAGO = {
  pago: (id: string) => `${base(id)}/pago`,
  comprobante: (id: string) => `${base(id)}/comprobante`,
  confirmar: (id: string) => `${base(id)}/comprobante/confirmar`,
  rechazar: (id: string) => `${base(id)}/comprobante/rechazar`,
} as const;

export const CAMPO_COMPROBANTE = "archivo";
const TIMEOUT_SUBIDA_MS = 60_000;

export class HttpPagosRepository implements PagosRepository {
  constructor(private readonly http: HttpClient) {}

  obtener(pedidoId: string) {
    return this.enviar({ method: "GET", path: RUTAS_PAGO.pago(pedidoId) });
  }

  subirComprobante(pedidoId: string, archivo: ArchivoComprobante) {
    return this.enviar({
      method: "POST",
      path: RUTAS_PAGO.comprobante(pedidoId),
      body: formularioConArchivo(CAMPO_COMPROBANTE, archivo),
      timeoutMs: TIMEOUT_SUBIDA_MS,
    });
  }

  confirmar(pedidoId: string) {
    return this.enviar({
      method: "POST",
      path: RUTAS_PAGO.confirmar(pedidoId),
    });
  }

  rechazar(pedidoId: string, motivo: string | null) {
    return this.enviar({
      method: "POST",
      path: RUTAS_PAGO.rechazar(pedidoId),
      body: { motivo },
    });
  }

  private async enviar(
    request: HttpRequest,
  ): Promise<Result<PagoPedido, PagoFallo>> {
    try {
      const { status, data } = await this.http.send(request);
      if (status === 200 || status === 201) {
        const pago = aPagoPedido(data);
        return pago ? ok(pago) : fail({ tipo: "servidor" });
      }
      if (status === 401) return fail({ tipo: "sesion" });
      if (status === 403) return fail({ tipo: "sin-permiso" });
      if (status === 404) return fail({ tipo: "no-encontrado" });
      if (status === 413) {
        return fail({
          tipo: "rechazado",
          mensaje: "El archivo es demasiado grande.",
        });
      }
      if ([400, 409, 415, 422].includes(status)) {
        return fail({
          tipo: "rechazado",
          mensaje:
            mensajeDelServidor(data) ??
            (status === 409
              ? "El pago cambió de estado. Actualiza la pantalla."
              : "El servidor rechazó la solicitud."),
        });
      }
      return fail({ tipo: "servidor" });
    } catch (error) {
      return fail({ tipo: error instanceof NetworkError ? "red" : "servidor" });
    }
  }
}
