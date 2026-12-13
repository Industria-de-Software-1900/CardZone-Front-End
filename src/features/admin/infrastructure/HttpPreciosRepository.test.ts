import {
  NetworkError,
  type HttpClient,
  type HttpRequest,
  type HttpResponse,
} from "../../../core/http/HttpClient";
import { HttpPreciosRepository } from "./HttpPreciosRepository";

class HttpFalso implements HttpClient {
  peticiones: HttpRequest[] = [];
  constructor(
    private readonly responder: (r: HttpRequest) => Promise<HttpResponse>,
  ) {}
  async send<T>(request: HttpRequest): Promise<HttpResponse<T>> {
    this.peticiones.push(request);
    return (await this.responder(request)) as HttpResponse<T>;
  }
}

const crear = (responder: (r: HttpRequest) => Promise<HttpResponse>) => {
  const http = new HttpFalso(responder);
  return { http, repo: new HttpPreciosRepository(http) };
};

const ADMIN = "a0000000-0000-0000-0000-000000000001";

describe("HttpPreciosRepository", () => {
  it("lista precios con vigente e historial ordenado", async () => {
    const { http, repo } = crear(async () => ({
      status: 200,
      data: {
        precios: [
          {
            clave: "destacado.3d",
            moneda: "HNL",
            vigente: {
              monto: 40,
              vigenteDesde: "2026-01-01T00:00:00Z",
              creadoPor: null,
              estado: "Vigente",
            },
            historial: [
              {
                monto: 40,
                vigenteDesde: "2026-01-01T00:00:00Z",
                creadoPor: null,
                estado: "Vigente",
              },
              {
                monto: 45,
                vigenteDesde: "2026-12-20T00:00:00Z",
                creadoPor: ADMIN,
                estado: "Programado",
              },
            ],
          },
          { moneda: "HNL" },
        ],
      },
    }));
    const r = await repo.listar();
    expect(http.peticiones[0]).toMatchObject({
      method: "GET",
      path: "/api/v1/admin/precios",
    });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value).toHaveLength(1);
    expect(r.value[0].vigente?.monto).toBe(40);
    expect(r.value[0].historial.map((h) => h.monto)).toEqual([45, 40]);
    expect(r.value[0].historial[0]).toMatchObject({
      creadoPor: ADMIN,
      estado: "Programado",
    });
  });

  it("actualiza con PUT por clave; hoy manda vigenteDesde null", async () => {
    const { http, repo } = crear(async () => ({
      status: 201,
      data: { clave: "destacado.3d", monto: 50, programado: false },
    }));
    expect(
      await repo.actualizar({
        clave: "destacado.3d",
        monto: 50,
        vigenteDesde: null,
      }),
    ).toEqual({ ok: true, value: { programado: false } });
    expect(http.peticiones[0]).toMatchObject({
      method: "PUT",
      path: "/api/v1/admin/precios/destacado.3d",
      body: { monto: 50, vigenteDesde: null },
    });

    const fecha = new Date(Date.UTC(2026, 11, 20));
    await repo.actualizar({ clave: "x", monto: 1, vigenteDesde: fecha });
    expect(http.peticiones[1].body).toEqual({
      monto: 1,
      vigenteDesde: "2026-12-20T00:00:00.000Z",
    });
  });

  it("traduce 409, 403, 401 y sin conexión", async () => {
    const con = (status: number, data?: unknown) =>
      crear(async () => ({ status, data })).repo.actualizar({
        clave: "x",
        monto: 1,
        vigenteDesde: null,
      });
    expect(await con(409, { detail: "Ya hay un precio de 'x'." })).toEqual({
      ok: false,
      error: { tipo: "rechazado", mensaje: "Ya hay un precio de 'x'." },
    });
    expect(await con(403)).toEqual({
      ok: false,
      error: { tipo: "sin-permiso" },
    });
    expect(await con(401)).toEqual({ ok: false, error: { tipo: "sesion" } });
    const { repo } = crear(async () => {
      throw new NetworkError();
    });
    expect(await repo.listar()).toEqual({ ok: false, error: { tipo: "red" } });
  });

  it("junta los nombres de administradores y super administradores", async () => {
    const { http, repo } = crear(async (r) => ({
      status: 200,
      data: {
        items: r.path.includes("rol=Administrador")
          ? [{ id: ADMIN.toUpperCase(), nombreUsuario: "ana_admin" }]
          : [{ id: "s1", nombreUsuario: "jefe" }],
        pagina: 1,
        tamanoPagina: 50,
        total: 1,
      },
    }));
    expect(await repo.nombresAdministradores()).toEqual({
      ok: true,
      value: { [ADMIN]: "ana_admin", s1: "jefe" },
    });
    expect(http.peticiones.map((p) => p.path)).toEqual([
      "/api/v1/admin/usuarios?rol=Administrador&pagina=1&tamanoPagina=50",
      "/api/v1/admin/usuarios?rol=Super_Administrador&pagina=1&tamanoPagina=50",
    ]);
  });
});
