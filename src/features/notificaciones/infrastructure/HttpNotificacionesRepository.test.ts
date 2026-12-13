import {
  NetworkError,
  type HttpClient,
  type HttpRequest,
  type HttpResponse,
} from "../../../core/http/HttpClient";
import type { PreferenciaNotificacion } from "../domain/entities/Notificacion";
import { HttpNotificacionesRepository } from "./HttpNotificacionesRepository";

const crear = (responder: () => Promise<HttpResponse>) => {
  const peticiones: HttpRequest[] = [];
  const http: HttpClient = {
    async send<T>(r: HttpRequest) {
      peticiones.push(r);
      return (await responder()) as HttpResponse<T>;
    },
  };
  return { peticiones, repo: new HttpNotificacionesRepository(http) };
};

const pref: PreferenciaNotificacion = {
  tipo: "MensajeNuevo",
  descripcion: "Mensajes",
  obligatoria: false,
  app: true,
  correo: false,
  push: false,
};

describe("HttpNotificacionesRepository", () => {
  it("lista con GET paginado y mapea", async () => {
    const { peticiones, repo } = crear(async () => ({
      status: 200,
      data: {
        items: [
          {
            id: "n1",
            tipo: "OfertaRecibida",
            titulo: "Oferta",
            texto: "Le ofrecen L 100.00",
            enlace: "/publicaciones/p1",
            creadaEn: "2026-12-01T10:00:00Z",
            leidaEn: null,
          },
          { sinId: true },
        ],
        pagina: 1,
        tamanoPagina: 20,
        total: 1,
      },
    }));
    const r = await repo.listar(1, 20);
    expect(peticiones[0]?.path).toBe(
      "/api/v1/notificaciones?Pagina=1&TamanoPagina=20",
    );
    expect(r.ok && r.value.items).toHaveLength(1);
    expect(r.ok && r.value.items[0]?.enlace).toBe("/publicaciones/p1");
  });

  it("cuenta no leídas", async () => {
    const { peticiones, repo } = crear(async () => ({
      status: 200,
      data: { cantidad: 4 },
    }));
    const r = await repo.contarNoLeidas();
    expect(peticiones[0]?.path).toBe("/api/v1/notificaciones/no-leidas");
    expect(r.ok && r.value).toBe(4);
  });

  it("marca una y todas como leídas con POST", async () => {
    const { peticiones, repo } = crear(async () => ({
      status: 204,
      data: undefined,
    }));
    await repo.marcarLeida("n 1");
    await repo.leerTodas();
    expect(peticiones.map((p) => `${p.method} ${p.path}`)).toEqual([
      "POST /api/v1/notificaciones/n%201/leida",
      "POST /api/v1/notificaciones/leer-todas",
    ]);
  });

  it("actualiza preferencias con PUT enviando solo tipo y canales", async () => {
    const { peticiones, repo } = crear(async () => ({
      status: 200,
      data: [{ ...pref, correo: true }],
    }));
    const r = await repo.actualizarPreferencias([{ ...pref, correo: true }]);
    expect(peticiones[0]).toEqual({
      method: "PUT",
      path: "/api/v1/notificaciones/preferencias",
      body: {
        preferencias: [
          { tipo: "MensajeNuevo", app: true, correo: true, push: false },
        ],
      },
    });
    expect(r.ok && r.value[0]?.correo).toBe(true);
  });

  it("un 422 es una preferencia obligatoria, con el mensaje del servidor", async () => {
    const { repo } = crear(async () => ({
      status: 422,
      data: { detail: "No se puede desactivar." },
    }));
    const r = await repo.actualizarPreferencias([pref]);
    expect(!r.ok && r.error).toEqual({
      tipo: "obligatoria",
      mensaje: "No se puede desactivar.",
    });
  });

  it("traduce 401 y falta de red", async () => {
    const e = await crear(async () => ({
      status: 401,
      data: undefined,
    })).repo.leerTodas();
    expect(!e.ok && e.error.tipo).toBe("sesion");
    const red = await crear(async () => {
      throw new NetworkError();
    }).repo.contarNoLeidas();
    expect(!red.ok && red.error.tipo).toBe("red");
  });
});
