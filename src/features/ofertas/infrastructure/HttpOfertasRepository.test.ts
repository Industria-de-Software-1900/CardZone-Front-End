import {
  NetworkError,
  type HttpClient,
  type HttpRequest,
  type HttpResponse,
} from "../../../core/http/HttpClient";
import { HttpOfertasRepository } from "./HttpOfertasRepository";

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
  return { pedidas, repo: new HttpOfertasRepository(http) };
}

const OFERTA = {
  id: "o1",
  publicacionId: "a1",
  conversacionId: "c1",
  compradorId: "u1",
  vendedorId: "v1",
  precioPublicado: 1200,
  montoActual: 1100,
  estado: "Contraofertada",
  rondas: [
    { autorId: "v1", monto: 1100, creadaEn: "2026-12-12T11:00:00Z" },
    { autorId: "u1", monto: 900, creadaEn: "2026-12-12T10:00:00Z" },
  ],
  venceEn: "2026-12-14T11:00:00Z",
  pedidoId: null,
  creadaEn: "2026-12-12T10:00:00Z",
  publicacion: { titulo: "Charizard", fotoUrl: "http://f/1.jpg" },
};

describe("HttpOfertasRepository", () => {
  it("crea la oferta con POST /api/v1/ofertas", async () => {
    const { repo, pedidas } = cliente({ status: 201, data: OFERTA });
    const r = await repo.crear("a1", 900);
    expect(pedidas[0]).toEqual({
      method: "POST",
      path: "/api/v1/ofertas",
      body: { publicacionId: "a1", monto: 900 },
    });
    expect(r.ok && r.value).toMatchObject({
      id: "o1",
      conversacionId: "c1",
      estado: "Contraofertada",
      publicacion: { titulo: "Charizard" },
    });
  });

  it("ordena las rondas por fecha", async () => {
    const { repo } = cliente({ status: 200, data: OFERTA });
    const r = await repo.obtener("o1");
    expect(r.ok && r.value.rondas.map((x) => x.monto)).toEqual([900, 1100]);
  });

  it("lista las ofertas de una conversación e ignora las mal formadas", async () => {
    const { repo, pedidas } = cliente({
      status: 200,
      data: [OFERTA, { id: "roto" }],
    });
    const r = await repo.listarDeConversacion("c 1");
    expect(pedidas[0].path).toBe("/api/v1/conversaciones/c%201/ofertas");
    expect(r.ok && r.value.map((o) => o.id)).toEqual(["o1"]);
  });

  it.each([
    ["aceptar", "/api/v1/ofertas/o1/aceptar", undefined],
    ["rechazar", "/api/v1/ofertas/o1/rechazar", undefined],
  ] as const)("%s usa %s", async (accion, path, body) => {
    const { repo, pedidas } = cliente({ status: 200, data: OFERTA });
    await repo[accion]("o1");
    expect(pedidas[0]).toEqual({ method: "POST", path, body });
  });

  it("contraoferta envía el monto", async () => {
    const { repo, pedidas } = cliente({ status: 200, data: OFERTA });
    await repo.contraofertar("o1", 1000);
    expect(pedidas[0]).toEqual({
      method: "POST",
      path: "/api/v1/ofertas/o1/contraofertar",
      body: { monto: 1000 },
    });
  });

  it("mapea el pedido creado al aceptar", async () => {
    const { repo } = cliente({
      status: 200,
      data: { ...OFERTA, estado: "Aceptada", pedidoId: "p9" },
    });
    const r = await repo.aceptar("o1");
    expect(r.ok && r.value).toMatchObject({
      estado: "Aceptada",
      pedidoId: "p9",
    });
  });

  it("409 con code conocido usa el texto de la app y conserva la conversación", async () => {
    const { repo } = cliente({
      status: 409,
      data: {
        code: "OfertaActivaExistente",
        detail: "x",
        conversacionId: "c7",
      },
    });
    const r = await repo.crear("a1", 900);
    expect(!r.ok && r.error).toEqual({
      tipo: "conflicto",
      codigo: "OfertaActivaExistente",
      mensaje:
        "Ya tiene una oferta en curso para este anuncio. Revísela en el chat.",
      conversacionId: "c7",
    });
  });

  it("409 sin code usa el detalle del servidor", async () => {
    const { repo } = cliente({ status: 409, data: { detail: "Cambió." } });
    const r = await repo.aceptar("o1");
    expect(!r.ok && r.error).toMatchObject({
      codigo: "Conflicto",
      mensaje: "Cambió.",
    });
  });

  it("400 devuelve el error del campo monto", async () => {
    const { repo } = cliente({
      status: 400,
      data: { errors: { monto: ["La oferta mínima es L 600.00."] } },
    });
    const r = await repo.crear("a1", 100);
    expect(!r.ok && r.error).toEqual({
      tipo: "invalido",
      mensaje: "La oferta mínima es L 600.00.",
    });
  });

  it.each([
    [401, { tipo: "sesion" }],
    [403, { tipo: "sinPermiso" }],
    [404, { tipo: "noEncontrada" }],
    [500, { tipo: "servidor" }],
  ])("status %i → %o", async (status, fallo) => {
    const { repo } = cliente({ status, data: undefined });
    expect(await repo.obtener("o1")).toEqual({ ok: false, error: fallo });
  });

  it("sin red devuelve el fallo red", async () => {
    const { repo } = cliente(new NetworkError());
    expect(await repo.obtener("o1")).toEqual({
      ok: false,
      error: { tipo: "red" },
    });
  });

  it("una respuesta 200 mal formada es un fallo del servidor", async () => {
    const { repo } = cliente({ status: 200, data: { id: "o1" } });
    expect(await repo.obtener("o1")).toEqual({
      ok: false,
      error: { tipo: "servidor" },
    });
  });
});
