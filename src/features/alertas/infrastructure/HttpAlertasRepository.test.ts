import {
  NetworkError,
  type HttpClient,
  type HttpRequest,
  type HttpResponse,
} from "../../../core/http/HttpClient";
import { HttpAlertasRepository } from "./HttpAlertasRepository";

const crear = (responder: () => Promise<HttpResponse>) => {
  const peticiones: HttpRequest[] = [];
  const http: HttpClient = {
    async send<T>(r: HttpRequest) {
      peticiones.push(r);
      return (await responder()) as HttpResponse<T>;
    },
  };
  return { peticiones, repo: new HttpAlertasRepository(http) };
};

const dto = {
  id: "a1",
  texto: "pikachu",
  categoria: "TCG",
  condicion: ["NM"],
  ciudad: null,
  precioMaximo: 500,
  activa: true,
  creadoEn: "2026-12-01T10:00:00Z",
};

const NUEVA = {
  texto: "pikachu",
  categoria: null,
  condicion: [],
  ciudad: null,
  precioMaximo: null,
};

describe("HttpAlertasRepository", () => {
  it("lista con GET", async () => {
    const { peticiones, repo } = crear(async () => ({
      status: 200,
      data: [dto],
    }));
    const r = await repo.listar();
    expect(peticiones[0]).toEqual({ method: "GET", path: "/api/v1/alertas" });
    expect(r.ok && r.value[0]?.texto).toBe("pikachu");
  });

  it("crea con POST y el cuerpo de la alerta", async () => {
    const { peticiones, repo } = crear(async () => ({
      status: 201,
      data: dto,
    }));
    const r = await repo.crear(NUEVA);
    expect(r.ok).toBe(true);
    expect(peticiones[0]).toEqual({
      method: "POST",
      path: "/api/v1/alertas",
      body: NUEVA,
    });
  });

  it("un 400 se muestra en el campo afectado", async () => {
    const { repo } = crear(async () => ({
      status: 400,
      data: {
        errors: { Texto: ["Demasiado largo."], PrecioMaximo: ["Inválido."] },
      },
    }));
    const r = await repo.crear(NUEVA);
    expect(!r.ok && r.error).toEqual({
      tipo: "validacion",
      errores: { texto: "Demasiado largo.", precioMaximo: "Inválido." },
    });
  });

  it("un 422 es el límite de alertas activas, con el mensaje del servidor", async () => {
    const { repo } = crear(async () => ({
      status: 422,
      data: { detail: "Límite alcanzado." },
    }));
    const r = await repo.crear(NUEVA);
    expect(!r.ok && r.error).toEqual({
      tipo: "limite",
      mensaje: "Límite alcanzado.",
    });
  });

  it("pausa con PATCH, elimina con DELETE y traduce 404/401/red", async () => {
    const ok = crear(async () => ({
      status: 200,
      data: { ...dto, activa: false },
    }));
    const r = await ok.repo.cambiarEstado("a1", false);
    expect(ok.peticiones[0]).toEqual({
      method: "PATCH",
      path: "/api/v1/alertas/a1",
      body: { activa: false },
    });
    expect(r.ok && r.value.activa).toBe(false);

    const del = crear(async () => ({ status: 204, data: undefined }));
    expect((await del.repo.eliminar("a1")).ok).toBe(true);
    expect(del.peticiones[0]?.method).toBe("DELETE");

    const e404 = await crear(async () => ({
      status: 404,
      data: undefined,
    })).repo.eliminar("x");
    expect(!e404.ok && e404.error.tipo).toBe("noEncontrada");
    const e401 = await crear(async () => ({
      status: 401,
      data: undefined,
    })).repo.listar();
    expect(!e401.ok && e401.error.tipo).toBe("sesion");
    const red = await crear(async () => {
      throw new NetworkError();
    }).repo.listar();
    expect(!red.ok && red.error.tipo).toBe("red");
  });
});
