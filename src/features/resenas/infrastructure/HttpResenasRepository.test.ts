import {
  NetworkError,
  type HttpClient,
  type HttpRequest,
  type HttpResponse,
} from "../../../core/http/HttpClient";
import { HttpResenasRepository } from "./HttpResenasRepository";

class HttpFalso implements HttpClient {
  peticiones: HttpRequest[] = [];
  constructor(private readonly responder: () => Promise<HttpResponse>) {}
  async send<T>(request: HttpRequest): Promise<HttpResponse<T>> {
    this.peticiones.push(request);
    return (await this.responder()) as HttpResponse<T>;
  }
}

const crear = (status: number, data?: unknown) => {
  const http = new HttpFalso(async () => ({ status, data }));
  return { http, repo: new HttpResenasRepository(http) };
};

describe("HttpResenasRepository (HU-08.1)", () => {
  it("califica el pedido; comentario vacío va como null", async () => {
    const { http, repo } = crear(201, { id: "r1" });
    expect(await repo.calificar("p 1", 5, "  ")).toEqual({
      ok: true,
      value: undefined,
    });
    expect(http.peticiones[0]).toMatchObject({
      method: "POST",
      path: "/api/v1/pedidos/p%201/resena",
      body: { estrellas: 5, comentario: null },
    });
  });

  it("409 'Ya calificaste' es ya-calificado; otro 409 trae el motivo", async () => {
    expect(
      await crear(409, {
        detail: "Ya calificaste este pedido.",
      }).repo.calificar("p", 4, ""),
    ).toEqual({ ok: false, error: { tipo: "ya-calificado" } });
    expect(
      await crear(409, {
        detail: "Solo se califican pedidos completados.",
      }).repo.calificar("p", 4, ""),
    ).toEqual({
      ok: false,
      error: {
        tipo: "rechazado",
        mensaje: "Solo se califican pedidos completados.",
      },
    });
  });

  it("403, 401 y sin conexión", async () => {
    expect(await crear(403).repo.calificar("p", 4, "")).toMatchObject({
      ok: false,
      error: { tipo: "rechazado" },
    });
    expect(await crear(401).repo.calificar("p", 4, "")).toEqual({
      ok: false,
      error: { tipo: "sesion" },
    });
    const repo = new HttpResenasRepository(
      new HttpFalso(async () => {
        throw new NetworkError();
      }),
    );
    expect(await repo.listar("u", 1)).toEqual({
      ok: false,
      error: { tipo: "red" },
    });
  });

  it("lista reseñas paginadas con su autor", async () => {
    const { http, repo } = crear(200, {
      items: [
        {
          id: "r1",
          pedidoId: "p1",
          estrellas: 4,
          comentario: "Todo bien",
          rolCalificado: "Comprador",
          creadoEn: "2026-12-01T10:00:00Z",
          autor: { id: "u2", nombreUsuario: "ana_92", fotoUrl: null },
        },
        { estrellas: 3 },
      ],
      pagina: 1,
      tamanoPagina: 10,
      total: 11,
    });
    const r = await repo.listar("u1", 1);
    expect(http.peticiones[0].path).toBe(
      "/api/v1/usuarios/u1/resenas?pagina=1&tamanoPagina=10",
    );
    expect(r.ok && r.value).toMatchObject({
      pagina: 1,
      tamanoPagina: 10,
      total: 11,
      items: [
        {
          id: "r1",
          estrellas: 4,
          comentario: "Todo bien",
          rol: "Comprador",
          autor: { id: "u2", nombre: "ana_92", fotoUrl: null },
        },
      ],
    });
  });
});
