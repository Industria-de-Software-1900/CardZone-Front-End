import {
  type HttpClient,
  type HttpRequest,
  NetworkError,
} from "../../../core/http/HttpClient";
import { mensajeDelServidor } from "../../../core/http/problemDetails";
import type { Pagina } from "../../../core/paginacion/Pagina";
import { fail, ok, type Result } from "../../../core/result/Result";
import type { Resena, ResenaFallo } from "../domain/Resena";
import type { ResenasRepository } from "../domain/ResenasRepository";

/** Contrato de [BE] HU-08.1 (ResenasController). */
export const rutaCalificar = (pedidoId: string) =>
  `/api/v1/pedidos/${encodeURIComponent(pedidoId)}/resena`;
export const rutaResenas = (usuarioId: string, pagina: number) =>
  `/api/v1/usuarios/${encodeURIComponent(usuarioId)}/resenas?pagina=${pagina}&tamanoPagina=${TAMANO_PAGINA}`;
export const TAMANO_PAGINA = 10;

type Json = Record<string, unknown>;
const obj = (v: unknown): Json | null =>
  typeof v === "object" && v !== null ? (v as Json) : null;
const campo = (o: Json, n: string) =>
  o[n] ?? o[n[0].toUpperCase() + n.slice(1)];
const texto = (o: Json, n: string) => {
  const v = campo(o, n);
  return typeof v === "string" ? v : null;
};
const numero = (o: Json, n: string) => {
  const v = Number(campo(o, n));
  return Number.isFinite(v) ? v : 0;
};

export function aResena(data: unknown): Resena | null {
  const o = obj(data);
  const id = o && texto(o, "id");
  if (!o || !id) return null;
  const autor = obj(campo(o, "autor")) ?? {};
  const fecha = new Date(texto(o, "creadoEn") ?? "");
  return {
    id,
    estrellas: numero(o, "estrellas"),
    comentario: texto(o, "comentario") ?? "",
    rol: texto(o, "rolCalificado") === "Comprador" ? "Comprador" : "Vendedor",
    creadoEn: Number.isNaN(fecha.getTime()) ? null : fecha,
    autor: {
      id: texto(autor, "id") ?? "",
      nombre: texto(autor, "nombreUsuario") ?? "Usuario",
      fotoUrl: texto(autor, "fotoUrl") || null,
    },
  };
}

export class HttpResenasRepository implements ResenasRepository {
  constructor(private readonly http: HttpClient) {}

  calificar(pedidoId: string, estrellas: number, comentario: string) {
    return this.pedir(
      {
        method: "POST",
        path: rutaCalificar(pedidoId),
        body: { estrellas, comentario: comentario.trim() || null },
      },
      () => undefined,
    );
  }

  listar(usuarioId: string, pagina: number) {
    return this.pedir<Pagina<Resena>>(
      { method: "GET", path: rutaResenas(usuarioId, pagina) },
      (d) => {
        const o = obj(d);
        const items = o && campo(o, "items");
        if (!o || !Array.isArray(items)) return null;
        return {
          items: items.map(aResena).filter((r): r is Resena => r !== null),
          pagina: numero(o, "pagina") || pagina,
          tamanoPagina: numero(o, "tamanoPagina") || TAMANO_PAGINA,
          total: numero(o, "total"),
        };
      },
    );
  }

  private async pedir<T>(
    request: HttpRequest,
    mapear: (data: unknown) => T | null,
  ): Promise<Result<T, ResenaFallo>> {
    try {
      const { status, data } = await this.http.send(request);
      if (status >= 200 && status < 300) {
        const valor = mapear(data);
        return valor === null ? fail({ tipo: "servidor" }) : ok(valor);
      }
      if (status === 401) return fail({ tipo: "sesion" });
      if (status === 404) return fail({ tipo: "no-encontrado" });
      if (status === 409) {
        // El 409 también cubre "el pedido aún no está completado".
        const mensaje = mensajeDelServidor(data);
        return fail(
          !mensaje || /ya calificaste/i.test(mensaje)
            ? { tipo: "ya-calificado" }
            : { tipo: "rechazado", mensaje },
        );
      }
      if ([400, 403, 422].includes(status))
        return fail({
          tipo: "rechazado",
          mensaje:
            mensajeDelServidor(data) ??
            (status === 403
              ? "Solo el comprador o el vendedor del pedido pueden calificarlo."
              : "No se pudo enviar la calificación."),
        });
      return fail({ tipo: "servidor" });
    } catch (error) {
      return fail(
        error instanceof NetworkError ? { tipo: "red" } : { tipo: "servidor" },
      );
    }
  }
}
