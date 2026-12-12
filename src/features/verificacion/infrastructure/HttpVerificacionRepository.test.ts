import {
  NetworkError,
  type HttpClient,
  type HttpRequest,
  type HttpResponse,
} from "../../../core/http/HttpClient";
import { HttpVerificacionRepository } from "./HttpVerificacionRepository";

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
  return { http, repo: new HttpVerificacionRepository(http) };
};

describe("HttpVerificacionRepository", () => {
  it("solicita la verificación del anuncio", async () => {
    const { http, repo } = crear(async () => ({
      status: 201,
      data: { estado: "Pendiente" },
    }));
    expect(await repo.solicitar("p 1")).toEqual({
      ok: true,
      value: { estado: "Pendiente", motivo: null },
    });
    expect(http.peticiones[0]).toEqual({
      method: "POST",
      path: "/api/v1/publicaciones/p%201/verificacion",
    });
  });

  it("sin cuerpo, la solicitud queda pendiente", async () => {
    const { repo } = crear(async () => ({ status: 204, data: null }));
    const r = await repo.solicitar("p1");
    expect(r.ok && r.value.estado).toBe("Pendiente");
  });

  it("lista pendientes y mapea la cola", async () => {
    const { http, repo } = crear(async () => ({
      status: 200,
      data: {
        items: [
          {
            id: "s1",
            publicacionId: "p1",
            titulo: "Charizard",
            fotoUrl: "f.jpg",
            tipo: "Carta",
            condicionDeclarada: "NM",
            solicitadaEn: "2026-12-10T10:00:00Z",
            vendedor: { nombreUsuario: "ash" },
          },
          { id: "s2" },
        ],
        pagina: 1,
        tamanoPagina: 20,
        total: 1,
      },
    }));
    const r = await repo.listarPendientes(1, 20);
    expect(http.peticiones[0]!.path).toBe(
      "/api/v1/verificaciones/pendientes?pagina=1&tamano=20",
    );
    expect(r.ok && r.value.items).toEqual([
      {
        id: "s1",
        publicacionId: "p1",
        titulo: "Charizard",
        fotoUrl: "f.jpg",
        tipo: "carta",
        condicionDeclarada: "NM",
        solicitadaEn: "2026-12-10T10:00:00Z",
        vendedor: "ash",
      },
    ]);
  });

  it("obtiene la solicitud con las fotos en orden", async () => {
    const { repo } = crear(async () => ({
      status: 200,
      data: {
        id: "s1",
        titulo: "Zelda",
        tipo: "Videojuego",
        condicionDeclarada: "CIB",
        fotos: [
          { url: "b.jpg", orden: 2, esReverso: true },
          { url: "a.jpg", orden: 1 },
        ],
      },
    }));
    const r = await repo.obtener("s1");
    expect(r.ok && r.value.fotos).toEqual([
      { url: "a.jpg", esReverso: false },
      { url: "b.jpg", esReverso: true },
    ]);
  });

  it("envía el reporte", async () => {
    const { http, repo } = crear(async () => ({ status: 200, data: null }));
    const reporte = {
      autentico: true,
      condicionVerificada: "LP",
      observaciones: "",
    };
    expect(await repo.enviarReporte("s1", reporte)).toEqual({
      ok: true,
      value: undefined,
    });
    expect(http.peticiones[0]).toEqual({
      method: "POST",
      path: "/api/v1/verificaciones/s1/reporte",
      body: reporte,
    });
  });

  it.each([
    [401, { tipo: "sesion" }],
    [403, { tipo: "sin-permiso" }],
    [404, { tipo: "no-encontrada" }],
    [500, { tipo: "servidor" }],
    [409, { tipo: "rechazado", mensaje: "La verificación ya está en curso." }],
  ])("traduce HTTP %i", async (status, error) => {
    const { repo } = crear(async () => ({ status, data: null }));
    expect(await repo.solicitar("p1")).toEqual({ ok: false, error });
  });

  it("distingue errores de red", async () => {
    const { repo } = crear(async () => {
      throw new NetworkError();
    });
    expect(await repo.obtener("s1")).toEqual({
      ok: false,
      error: { tipo: "red" },
    });
  });
});
