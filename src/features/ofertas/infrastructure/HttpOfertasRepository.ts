import type { HttpClient, HttpRequest } from "../../../core/http/HttpClient";
import { fail, ok, type Result } from "../../../core/result/Result";
import type { Oferta } from "../domain/entities/Oferta";
import type { OfertasFallo } from "../domain/errors/OfertasFallo";
import type { OfertasRepository } from "../domain/repositories/OfertasRepository";
import type { ContraofertaDto, CrearOfertaDto } from "./dto/OfertasDto";
import { falloDeEstado, falloDeExcepcion } from "./fallosHttp";
import { aListaOfertas, aOferta } from "./mappers/ofertasMapper";

const id = (valor: string) => encodeURIComponent(valor);

export const RUTAS_OFERTAS = {
  ofertas: "/api/v1/ofertas",
  oferta: (ofertaId: string) => `/api/v1/ofertas/${id(ofertaId)}`,
  deConversacion: (conversacionId: string) =>
    `/api/v1/conversaciones/${id(conversacionId)}/ofertas`,
  aceptar: (ofertaId: string) => `/api/v1/ofertas/${id(ofertaId)}/aceptar`,
  rechazar: (ofertaId: string) => `/api/v1/ofertas/${id(ofertaId)}/rechazar`,
  contraofertar: (ofertaId: string) =>
    `/api/v1/ofertas/${id(ofertaId)}/contraofertar`,
};

/** Cliente REST de las ofertas; el contrato está en `docs/api/contrato-ofertas.md`. */
export class HttpOfertasRepository implements OfertasRepository {
  constructor(private readonly http: HttpClient) {}

  crear(publicacionId: string, monto: number) {
    const body: CrearOfertaDto = { publicacionId, monto };
    return this.pedir(
      { method: "POST", path: RUTAS_OFERTAS.ofertas, body },
      aOferta,
    );
  }

  obtener(ofertaId: string) {
    return this.pedir(
      { method: "GET", path: RUTAS_OFERTAS.oferta(ofertaId) },
      aOferta,
    );
  }

  listarDeConversacion(conversacionId: string) {
    return this.pedir(
      { method: "GET", path: RUTAS_OFERTAS.deConversacion(conversacionId) },
      aListaOfertas,
    );
  }

  aceptar(ofertaId: string) {
    return this.pedir(
      { method: "POST", path: RUTAS_OFERTAS.aceptar(ofertaId) },
      aOferta,
    );
  }

  rechazar(ofertaId: string) {
    return this.pedir(
      { method: "POST", path: RUTAS_OFERTAS.rechazar(ofertaId) },
      aOferta,
    );
  }

  contraofertar(ofertaId: string, monto: number) {
    const body: ContraofertaDto = { monto };
    return this.pedir(
      { method: "POST", path: RUTAS_OFERTAS.contraofertar(ofertaId), body },
      aOferta,
    );
  }

  private async pedir<T extends Oferta | Oferta[]>(
    request: HttpRequest,
    mapear: (data: unknown) => T | null,
  ): Promise<Result<T, OfertasFallo>> {
    try {
      const { status, data } = await this.http.send(request);
      if (status >= 200 && status < 300) {
        const valor = mapear(data);
        return valor !== null ? ok(valor) : fail({ tipo: "servidor" });
      }
      return fail(falloDeEstado(status, data));
    } catch (error) {
      return fail(falloDeExcepcion(error));
    }
  }
}
