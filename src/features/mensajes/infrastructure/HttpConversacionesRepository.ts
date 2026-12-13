import type { HttpClient } from "../../../core/http/HttpClient";
import { fail, ok, type Result } from "../../../core/result/Result";
import type {
  Conversacion,
  ResumenConversacion,
} from "../domain/entities/Conversacion";
import type { Mensaje } from "../domain/entities/Mensaje";
import type { MensajesFallo } from "../domain/errors/MensajesFallo";
import type { ConversacionesRepository } from "../domain/repositories/ConversacionesRepository";
import { falloDeEstado, falloDeExcepcion } from "./fallosHttp";
import {
  aConversacion,
  aListaConversaciones,
  aListaMensajes,
  comoObjeto,
} from "./mappers/mensajesMapper";

export const RUTA_CONVERSACIONES = "/api/v1/conversaciones";
/** Cuántos mensajes recientes se piden al abrir el chat. */
export const LIMITE_HISTORIAL = 100;

/** Cliente REST de las conversaciones; el contrato está en `ConversacionesController` del backend. */
export class HttpConversacionesRepository implements ConversacionesRepository {
  constructor(
    private readonly http: HttpClient,
    /** Usuario de la sesión, para marcar cuáles mensajes son propios. */
    private readonly obtenerMiId: () => Promise<string | null>,
  ) {}

  async listar(): Promise<Result<ResumenConversacion[], MensajesFallo>> {
    return this.pedir("GET", RUTA_CONVERSACIONES, (data) =>
      aListaConversaciones(data),
    );
  }

  async obtener(id: string): Promise<Result<Conversacion, MensajesFallo>> {
    return this.pedir("GET", `${RUTA_CONVERSACIONES}/${id}`, aConversacion);
  }

  async historial(id: string): Promise<Result<Mensaje[], MensajesFallo>> {
    const miId = await this.obtenerMiId();
    return this.pedir(
      "GET",
      `${RUTA_CONVERSACIONES}/${id}/mensajes?limite=${LIMITE_HISTORIAL}`,
      (data) => aListaMensajes(data, miId),
    );
  }

  async abrirDeAnuncio(
    anuncioId: string,
  ): Promise<Result<{ id: string }, MensajesFallo>> {
    return this.pedir(
      "POST",
      RUTA_CONVERSACIONES,
      (data) => {
        const id = comoObjeto<{ id?: unknown }>(data)?.id;
        return typeof id === "string" && id !== "" ? { id } : null;
      },
      { publicacionId: anuncioId },
    );
  }

  async marcarLeida(id: string): Promise<Result<true, MensajesFallo>> {
    return this.pedir(
      "POST",
      `${RUTA_CONVERSACIONES}/${id}/leer`,
      () => true as const,
    );
  }

  private async pedir<T>(
    method: "GET" | "POST",
    path: string,
    mapear: (data: unknown) => T | null,
    body?: unknown,
  ): Promise<Result<T, MensajesFallo>> {
    try {
      const { status, data } = await this.http.send({ method, path, body });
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
