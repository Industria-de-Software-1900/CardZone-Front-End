import {
  NetworkError,
  type HttpClient,
  type HttpRequest,
  type HttpResponse,
} from "../../../core/http/HttpClient";
import { HttpMisPublicacionesRepository } from "./HttpMisPublicacionesRepository";

class HttpFalso implements HttpClient {
  respuesta: HttpResponse = { status: 200, data: undefined };
  lanzarRed = false;
  ultima?: HttpRequest;
  async send<T = unknown>(request: HttpRequest): Promise<HttpResponse<T>> {
    this.ultima = request;
    if (this.lanzarRed) throw new NetworkError();
    return this.respuesta as HttpResponse<T>;
  }
}

const DTO = {
  id: "p-1",
  titulo: "Charizard",
  precio: 3500,
  modalidad: "Venta",
  estado: "Pausada",
  condicionDeclarada: "NM",
  fotoPrincipal: "https://cdn.test/f.jpg",
  vistas: 7,
  creadoEn: "2026-12-01T10:00:00Z",
  actualizadoEn: "2026-12-02T10:00:00Z",
};

describe("HttpMisPublicacionesRepository", () => {
  let http: HttpFalso;
  let repo: HttpMisPublicacionesRepository;
  beforeEach(() => {
    http = new HttpFalso();
    repo = new HttpMisPublicacionesRepository(http);
  });

  it("lista con Estado, Pagina y TamanoPagina y mapea la respuesta", async () => {
    http.respuesta = {
      status: 200,
      data: { items: [DTO], pagina: 2, tamanoPagina: 20, total: 21 },
    };

    const res = await repo.listar({
      estado: "Pausada",
      pagina: 2,
      tamanoPagina: 20,
    });

    expect(http.ultima?.method).toBe("GET");
    expect(http.ultima?.path).toBe(
      "/api/v1/publicaciones/mias?Estado=Pausada&Pagina=2&TamanoPagina=20",
    );
    expect(res).toEqual({
      ok: true,
      value: {
        items: [
          expect.objectContaining({
            id: "p-1",
            estado: "Pausada",
            precio: 3500,
            fotoPrincipal: "https://cdn.test/f.jpg",
          }),
        ],
        pagina: 2,
        tamanoPagina: 20,
        total: 21,
      },
    });
  });

  it("sin filtro no envía Estado", async () => {
    http.respuesta = { status: 200, data: { items: [], total: 0 } };
    await repo.listar({ pagina: 1, tamanoPagina: 20 });
    expect(http.ultima?.path).toBe(
      "/api/v1/publicaciones/mias?Pagina=1&TamanoPagina=20",
    );
  });

  it("un estado desconocido se muestra como Oculta (sin acciones)", async () => {
    http.respuesta = {
      status: 200,
      data: { items: [{ ...DTO, estado: "Rara" }], total: 1 },
    };
    const res = await repo.listar({ pagina: 1, tamanoPagina: 20 });
    expect(res.ok && res.value.items[0]?.estado).toBe("Oculta");
  });

  it.each([
    [200, undefined, { tipo: "servidor" }],
    [401, undefined, { tipo: "sesion" }],
    [500, undefined, { tipo: "servidor" }],
  ])("listar con status %i falla como %j", async (status, data, esperado) => {
    http.respuesta = { status, data };
    expect(await repo.listar({ pagina: 1, tamanoPagina: 20 })).toEqual({
      ok: false,
      error: esperado,
    });
  });

  it("pausa y reactiva con POST", async () => {
    http.respuesta = { status: 204, data: undefined };
    expect((await repo.pausar("p-1")).ok).toBe(true);
    expect(http.ultima).toMatchObject({
      method: "POST",
      path: "/api/v1/publicaciones/p-1/pausar",
    });
    await repo.reactivar("p-1");
    expect(http.ultima?.path).toBe("/api/v1/publicaciones/p-1/reactivar");
  });

  it("elimina con DELETE", async () => {
    http.respuesta = { status: 204, data: undefined };
    expect((await repo.eliminar("p-1")).ok).toBe(true);
    expect(http.ultima).toMatchObject({
      method: "DELETE",
      path: "/api/v1/publicaciones/p-1",
    });
  });

  it("devuelve el mensaje del servidor en un 409 y en un 422", async () => {
    http.respuesta = {
      status: 409,
      data: { detail: "Hay un pedido en curso." },
    };
    expect(await repo.eliminar("p-1")).toEqual({
      ok: false,
      error: { tipo: "conflicto", mensaje: "Hay un pedido en curso." },
    });
    http.respuesta = {
      status: 422,
      data: { detail: "Límite del plan Gratis." },
    };
    expect(await repo.reactivar("p-1")).toEqual({
      ok: false,
      error: { tipo: "limite", mensaje: "Límite del plan Gratis." },
    });
  });

  it("mapea 403, 404 y la falta de red", async () => {
    http.respuesta = { status: 403, data: undefined };
    expect((await repo.pausar("p-1")).ok).toBe(false);
    http.respuesta = { status: 404, data: undefined };
    expect(await repo.pausar("p-1")).toEqual({
      ok: false,
      error: { tipo: "noEncontrada" },
    });
    http.lanzarRed = true;
    expect(await repo.pausar("p-1")).toEqual({
      ok: false,
      error: { tipo: "red" },
    });
  });
});
