import {
  NetworkError,
  type HttpClient,
  type HttpRequest,
  type HttpResponse,
} from "../../../core/http/HttpClient";
import { HttpPedidosRepository } from "./HttpPedidosRepository";

class HttpFalso implements HttpClient {
  peticiones: HttpRequest[] = [];
  constructor(private readonly responder: () => Promise<HttpResponse>) {}
  async send<T>(request: HttpRequest): Promise<HttpResponse<T>> {
    this.peticiones.push(request);
    return (await this.responder()) as HttpResponse<T>;
  }
}

const crear = (responder: () => Promise<HttpResponse>) => {
  const http = new HttpFalso(responder);
  return { http, repo: new HttpPedidosRepository(http) };
};

const vacia = { items: [], pagina: 1, tamanoPagina: 20, total: 0 };

describe("HttpPedidosRepository", () => {
  it("pide las compras con estado y paginación en el query", async () => {
    const { http, repo } = crear(async () => ({ status: 200, data: vacia }));
    const r = await repo.listar("compras", "Enviado", 2, 20);
    expect(r).toEqual({ ok: true, value: vacia });
    expect(http.peticiones[0]).toEqual({
      method: "GET",
      path: "/api/v1/pedidos/compras?estado=Enviado&pagina=2&tamano=20",
    });
  });

  it("omite el estado cuando no hay filtro", async () => {
    const { http, repo } = crear(async () => ({ status: 200, data: vacia }));
    await repo.listar("ventas", null, 1, 20);
    expect(http.peticiones[0]!.path).toBe(
      "/api/v1/pedidos/ventas?pagina=1&tamano=20",
    );
  });

  it.each([
    [401, "sesion"],
    [500, "servidor"],
  ])("traduce HTTP %i a %s", async (status, error) => {
    const { repo } = crear(async () => ({ status, data: null }));
    expect(await repo.listar("compras", null, 1, 20)).toEqual({
      ok: false,
      error,
    });
  });

  it("falla con servidor si la respuesta no tiene forma de página", async () => {
    const { repo } = crear(async () => ({ status: 200, data: {} }));
    expect(await repo.listar("compras", null, 1, 20)).toEqual({
      ok: false,
      error: "servidor",
    });
  });

  it("distingue errores de red", async () => {
    const { repo } = crear(async () => {
      throw new NetworkError("sin red");
    });
    expect(await repo.listar("compras", null, 1, 20)).toEqual({
      ok: false,
      error: "red",
    });
  });
});
