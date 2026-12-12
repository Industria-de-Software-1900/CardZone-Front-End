import {
  NetworkError,
  type HttpClient,
  type HttpRequest,
  type HttpResponse,
} from "../../../core/http/HttpClient";
import { HttpCheckoutRepository } from "./HttpCheckoutRepository";

class HttpFalso implements HttpClient {
  peticiones: HttpRequest[] = [];
  constructor(private readonly responder: () => Promise<HttpResponse>) {}
  async send<T>(request: HttpRequest): Promise<HttpResponse<T>> {
    this.peticiones.push(request);
    return (await this.responder()) as HttpResponse<T>;
  }
}

const NUEVO = {
  publicacionId: "pub1",
  metodoPago: "Efectivo" as const,
  tipoEntrega: "EnPersona" as const,
  puntoEncuentro: "City Mall, Tegucigalpa",
};

const crear = (responder: () => Promise<HttpResponse>) => {
  const http = new HttpFalso(responder);
  return { http, repo: new HttpCheckoutRepository(http) };
};

describe("HttpCheckoutRepository", () => {
  it("crea el pedido con POST /api/v1/pedidos", async () => {
    const { http, repo } = crear(async () => ({
      status: 201,
      data: { id: "ped1", metodoPago: "Efectivo", estado: "Pendiente" },
    }));
    expect(await repo.crearPedido(NUEVO)).toEqual({
      ok: true,
      value: { id: "ped1", metodoPago: "Efectivo" },
    });
    expect(http.peticiones[0]).toEqual({
      method: "POST",
      path: "/api/v1/pedidos",
      body: NUEVO,
    });
  });

  it("un 409 significa que el artículo ya no está disponible", async () => {
    const { repo } = crear(async () => ({ status: 409, data: {} }));
    expect(await repo.crearPedido(NUEVO)).toEqual({
      ok: false,
      error: { tipo: "no-disponible" },
    });
  });

  it("usa el mensaje del backend en 400, 403 y 422", async () => {
    const { repo } = crear(async () => ({
      status: 422,
      data: { detail: "Verifica tu contacto antes de comprar." },
    }));
    expect(await repo.crearPedido(NUEVO)).toEqual({
      ok: false,
      error: {
        tipo: "rechazado",
        mensaje: "Verifica tu contacto antes de comprar.",
      },
    });
  });

  it("falla si la respuesta no trae id y distingue la red", async () => {
    const sinId = crear(async () => ({ status: 201, data: {} }));
    expect(await sinId.repo.crearPedido(NUEVO)).toEqual({
      ok: false,
      error: { tipo: "servidor" },
    });
    const red = crear(async () => {
      throw new NetworkError();
    });
    expect(await red.repo.crearPedido(NUEVO)).toEqual({
      ok: false,
      error: { tipo: "red" },
    });
  });
});
