import {
  NetworkError,
  type HttpClient,
  type HttpRequest,
  type HttpResponse,
} from "../../../core/http/HttpClient";
import { HttpBloqueosRepository } from "./HttpBloqueosRepository";

const crear = (responder: () => Promise<HttpResponse>) => {
  const peticiones: HttpRequest[] = [];
  const http: HttpClient = {
    async send<T>(r: HttpRequest) {
      peticiones.push(r);
      return (await responder()) as HttpResponse<T>;
    },
  };
  return { peticiones, repo: new HttpBloqueosRepository(http) };
};

describe("HttpBloqueosRepository", () => {
  it("lista los bloqueados e ignora entradas sin id", async () => {
    const { peticiones, repo } = crear(async () => ({
      status: 200,
      data: [
        {
          usuarioId: "u1",
          nombreUsuario: "ana",
          bloqueadoEn: "2026-12-01T10:00:00Z",
        },
        { nombreUsuario: "sin id" },
      ],
    }));
    const r = await repo.listar();
    expect(peticiones[0]).toEqual({
      method: "GET",
      path: "/api/v1/bloqueos",
      body: undefined,
    });
    expect(r.ok && r.value).toEqual([
      { id: "u1", nombre: "ana", bloqueadoEn: "2026-12-01T10:00:00Z" },
    ]);
  });

  it("bloquea con POST y desbloquea con DELETE", async () => {
    const { peticiones, repo } = crear(async () => ({
      status: 204,
      data: undefined,
    }));
    expect((await repo.bloquear("u 1")).ok).toBe(true);
    expect((await repo.desbloquear("u 1")).ok).toBe(true);
    expect(peticiones[0]).toMatchObject({
      method: "POST",
      path: "/api/v1/bloqueos",
      body: { usuarioId: "u 1" },
    });
    expect(peticiones[1]).toMatchObject({
      method: "DELETE",
      path: "/api/v1/bloqueos/u%201",
    });
  });

  it("un 422 USUARIO_BLOQUEADO muestra el mensaje del servidor", async () => {
    const r = await crear(async () => ({
      status: 422,
      data: {
        detail: "No puede enviar mensajes a este usuario.",
        codigo: "USUARIO_BLOQUEADO",
      },
    })).repo.listar();
    expect(!r.ok && r.error).toEqual({
      tipo: "invalido",
      mensaje: "No puede enviar mensajes a este usuario.",
    });
  });

  it("muestra el mensaje del servidor en 422 y traduce 401 y falta de red", async () => {
    const r422 = await crear(async () => ({
      status: 422,
      data: { detail: "No puede bloquearse a sí mismo." },
    })).repo.bloquear("yo");
    expect(!r422.ok && r422.error).toEqual({
      tipo: "invalido",
      mensaje: "No puede bloquearse a sí mismo.",
    });
    const r401 = await crear(async () => ({
      status: 401,
      data: undefined,
    })).repo.listar();
    expect(!r401.ok && r401.error.tipo).toBe("sesion");
    const red = await crear(async () => {
      throw new NetworkError();
    }).repo.listar();
    expect(!red.ok && red.error.tipo).toBe("red");
  });
});
