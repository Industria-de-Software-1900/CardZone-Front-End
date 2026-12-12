import {
  NetworkError,
  type HttpClient,
  type HttpRequest,
  type HttpResponse,
} from "../../../core/http/HttpClient";
import { HttpConversacionesRepository } from "./HttpConversacionesRepository";

function cliente(respuesta: HttpResponse | Error) {
  const pedidas: HttpRequest[] = [];
  const http: HttpClient = {
    send: <T>(r: HttpRequest) => {
      pedidas.push(r);
      return respuesta instanceof Error
        ? Promise.reject(respuesta)
        : Promise.resolve({
            status: respuesta.status,
            data: respuesta.data as T | undefined,
          });
    },
  };
  return {
    pedidas,
    repo: new HttpConversacionesRepository(http, async () => "yo"),
  };
}

const CONVERSACION = {
  id: "c1",
  publicacion: {
    id: "a1",
    titulo: "Charizard",
    fotoUrl: "http://f/1.jpg",
    precio: 1200,
  },
  interlocutor: { id: "v1", nombreUsuario: "cartas_hn" },
  ultimoMensaje: {
    texto: null,
    tieneFoto: true,
    enviadoEn: "2026-12-12T10:00:00Z",
  },
  noLeidos: 2,
};

describe("HttpConversacionesRepository", () => {
  it("lista las conversaciones con último mensaje y no leídos", async () => {
    const { repo, pedidas } = cliente({ status: 200, data: [CONVERSACION] });
    const r = await repo.listar();
    expect(pedidas[0]).toMatchObject({
      method: "GET",
      path: "/api/v1/conversaciones",
    });
    expect(r.ok && r.value[0]).toMatchObject({
      id: "c1",
      anuncio: { id: "a1", titulo: "Charizard", precio: 1200 },
      interlocutor: { nombre: "cartas_hn" },
      ultimoMensaje: "📷 Foto",
      noLeidos: 2,
    });
  });

  it("marca como propios los mensajes cuyo autor es el usuario de la sesión", async () => {
    const { repo, pedidas } = cliente({
      status: 200,
      data: [
        {
          id: "m1",
          conversacionId: "c1",
          autorId: "yo",
          texto: "Hola",
          enviadoEn: "2026-12-12T10:00:00Z",
        },
        {
          id: "m2",
          conversacionId: "c1",
          autorId: "v1",
          fotoUrl: "http://f/2.jpg",
          enviadoEn: "2026-12-12T10:01:00Z",
        },
        { id: "malo" },
      ],
    });
    const r = await repo.historial("c1");
    expect(pedidas[0].path).toBe(
      "/api/v1/conversaciones/c1/mensajes?limite=100",
    );
    expect(r.ok && r.value.map((m) => [m.id, m.esMio])).toEqual([
      ["m1", true],
      ["m2", false],
    ]);
  });

  it("conserva el ofertaId de los mensajes de sistema de una oferta", async () => {
    const { repo } = cliente({
      status: 200,
      data: [
        {
          id: "m3",
          conversacionId: "c1",
          autorId: "v1",
          texto: "Contraofertó L 1,100.00",
          ofertaId: "o1",
          enviadoEn: "2026-12-12T11:00:00Z",
        },
        {
          id: "m4",
          conversacionId: "c1",
          autorId: "v1",
          texto: "Hola",
          enviadoEn: "2026-12-12T11:01:00Z",
        },
      ],
    });
    const r = await repo.historial("c1");
    expect(r.ok && r.value.map((m) => m.ofertaId)).toEqual(["o1", null]);
  });

  it("abre la conversación de un anuncio enviando publicacionId", async () => {
    const { repo, pedidas } = cliente({ status: 201, data: { id: "c9" } });
    expect(await repo.abrirDeAnuncio("a1")).toEqual({
      ok: true,
      value: { id: "c9" },
    });
    expect(pedidas[0]).toMatchObject({
      method: "POST",
      path: "/api/v1/conversaciones",
      body: { publicacionId: "a1" },
    });
  });

  it("marcar leída acepta 204", async () => {
    const { repo, pedidas } = cliente({ status: 204, data: undefined });
    expect(await repo.marcarLeida("c1")).toEqual({ ok: true, value: true });
    expect(pedidas[0].path).toBe("/api/v1/conversaciones/c1/leer");
  });

  it("traduce los errores HTTP y de red", async () => {
    const f = async (r: HttpResponse | Error) => await cliente(r).repo.listar();
    expect(await f({ status: 401, data: undefined })).toEqual({
      ok: false,
      error: { tipo: "sesion" },
    });
    expect(await f({ status: 404, data: undefined })).toEqual({
      ok: false,
      error: { tipo: "noEncontrada" },
    });
    expect(await f({ status: 500, data: undefined })).toEqual({
      ok: false,
      error: { tipo: "servidor" },
    });
    expect(await f({ status: 200, data: { no: "es lista" } })).toEqual({
      ok: false,
      error: { tipo: "servidor" },
    });
    expect(await f(new NetworkError())).toEqual({
      ok: false,
      error: { tipo: "red" },
    });
    const { repo } = cliente({
      status: 422,
      data: { detail: "No puede escribirse a sí mismo." },
    });
    expect(await repo.abrirDeAnuncio("a1")).toEqual({
      ok: false,
      error: { tipo: "invalido", mensaje: "No puede escribirse a sí mismo." },
    });
  });
});
