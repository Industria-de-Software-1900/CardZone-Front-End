import type { HttpClient } from "../../../core/http/HttpClient";
import { fail, ok, type Result } from "../../../core/result/Result";
import type { UsuarioBloqueado } from "../domain/entities/Bloqueo";
import type { MensajesFallo } from "../domain/errors/MensajesFallo";
import type { BloqueosRepository } from "../domain/repositories/BloqueosRepository";
import { falloDeEstado, falloDeExcepcion } from "./fallosHttp";
import { aListaBloqueados } from "./mappers/bloqueosMapper";

/**
 * Contrato SUPUESTO de HU-07.3 (el backend aún lo está construyendo; ver
 * `docs/api/contrato-riesgo-y-bloqueo.md`). Al conectarlo, ajustar solo estas rutas,
 * `bloqueosMapper` y los campos marcados «HU-07.3» en `MensajesDto`.
 */
export const RUTAS_BLOQUEO = {
  lista: "/api/v1/bloqueos",
  usuario: (usuarioId: string) =>
    `/api/v1/bloqueos/${encodeURIComponent(usuarioId)}`,
} as const;

export class HttpBloqueosRepository implements BloqueosRepository {
  constructor(private readonly http: HttpClient) {}

  listar(): Promise<Result<UsuarioBloqueado[], MensajesFallo>> {
    return this.pedir("GET", RUTAS_BLOQUEO.lista, aListaBloqueados);
  }

  bloquear(usuarioId: string) {
    return this.pedir("POST", RUTAS_BLOQUEO.lista, () => true as const, {
      usuarioId,
    });
  }

  desbloquear(usuarioId: string) {
    return this.pedir(
      "DELETE",
      RUTAS_BLOQUEO.usuario(usuarioId),
      () => true as const,
    );
  }

  private async pedir<T>(
    method: "GET" | "POST" | "DELETE",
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
