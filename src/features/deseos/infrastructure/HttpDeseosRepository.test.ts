import {
  NetworkError,
  type HttpClient,
  type HttpRequest,
  type HttpResponse,
} from "../../../core/http/HttpClient";
import { HttpDeseosRepository } from "./HttpDeseosRepository";

const crear = (responder: () => Promise<HttpResponse>) => {
  const peticiones: HttpRequest[] = [];
  const http: HttpClient = {
    async send<T>(r: HttpRequest) {
      peticiones.push(r);
      return (await responder()) as HttpResponse<T>;
    },
  };
  return { peticiones, repo: new HttpDeseosRepository(http) };
};

describe("HttpDeseosRepository", () => {
  it("lista con GET paginado y mapea los anuncios", async () => {
    const { peticiones, repo } = crear(async () => ({
      status: 200,
      data: {
        items: [
          {
            publicacionId: "p1",
            titulo: "Charizard",
            precio: 3500,
            modalidad: "Venta",
            estado: "Activa",
            disponible: true,
            fotoUrl: null,
            agregadoEn: "2026-12-01T10:00:00Z",
          },
        ],
        pagina: 1,
        tamanoPagina: 20,
        total: 1,
      },
    }));
    const r = await repo.listar(1, 20);
    expect(peticiones[0]).toEqual({
      method: "GET",
      path: "/api/v1/deseos?Pagina=1&TamanoPagina=20",
    });
    expect(r.ok && r.value.items[0]?.titulo).toBe("Charizard");
    expect(r.ok && r.value.total).toBe(1);
  });

  it("agrega con PUT y quita con DELETE", async () => {
    const { peticiones, repo } = crear(async () => ({
      status: 204,
      data: undefined,
    }));
    expect((await repo.agregar("p 1")).ok).toBe(true);
    expect((await repo.quitar("p 1")).ok).toBe(true);
    expect(peticiones.map((p) => `${p.method} ${p.path}`)).toEqual([
      "PUT /api/v1/deseos/p%201",
      "DELETE /api/v1/deseos/p%201",
    ]);
  });

  it("traduce 401, 404, 500 y la falta de red", async () => {
    const tipo = async (status: number) => {
      const r = await crear(async () => ({
        status,
        data: undefined,
      })).repo.agregar("x");
      return !r.ok && r.error.tipo;
    };
    expect(await tipo(401)).toBe("sesion");
    expect(await tipo(404)).toBe("noEncontrada");
    expect(await tipo(500)).toBe("servidor");

    const sinRed = await crear(async () => {
      throw new NetworkError();
    }).repo.quitar("x");
    expect(!sinRed.ok && sinRed.error.tipo).toBe("red");
  });
});
