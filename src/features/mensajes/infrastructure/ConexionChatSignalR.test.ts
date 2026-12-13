import type { HttpClient, HttpRequest } from "../../../core/http/HttpClient";
import { ConexionChatSignalR, type HubLike } from "./ConexionChatSignalR";

class HubFalso implements HubLike {
  arranques = 0;
  falla = false;
  invocaciones: unknown[][] = [];
  respuesta: unknown = {
    id: "m1",
    conversacionId: "c1",
    autorId: "yo",
    texto: "Hola",
    enviadoEn: "2026-12-12T10:00:00Z",
  };
  private eventos = new Map<string, (...a: unknown[]) => void>();
  private cierres: (() => void)[] = [];
  private reconectando: (() => void)[] = [];
  private reconectado: (() => void)[] = [];

  async start() {
    this.arranques++;
    if (this.falla) throw new Error("sin red");
  }
  async stop() {}
  async invoke(metodo: string, ...args: unknown[]) {
    this.invocaciones.push([metodo, ...args]);
    return this.respuesta;
  }
  on(evento: string, escucha: (...a: unknown[]) => void) {
    this.eventos.set(evento, escucha);
  }
  onreconnecting(e: () => void) {
    this.reconectando.push(e);
  }
  onreconnected(e: () => void) {
    this.reconectado.push(e);
  }
  onclose(e: () => void) {
    this.cierres.push(e);
  }
  emitir(evento: string, ...args: unknown[]) {
    this.eventos.get(evento)?.(...args);
  }
  caeRed() {
    this.reconectando.forEach((e) => e());
  }
  vuelveRed() {
    this.reconectado.forEach((e) => e());
  }
  seRinde() {
    this.cierres.forEach((e) => e());
  }
}

function crear(
  respuestaHttp: { status: number; data?: unknown } = {
    status: 201,
    data: undefined,
  },
) {
  const hub = new HubFalso();
  const pedidas: HttpRequest[] = [];
  const http: HttpClient = {
    send: <T>(r: HttpRequest) => {
      pedidas.push(r);
      return Promise.resolve({
        status: respuestaHttp.status,
        data: respuestaHttp.data as T | undefined,
      });
    },
  };
  const conexion = new ConexionChatSignalR({
    crearHub: () => hub,
    http,
    obtenerMiId: async () => "yo",
    reintentoMs: 1000,
  });
  return { hub, conexion, pedidas };
}

describe("ConexionChatSignalR", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it("conecta, avisa los estados y no abre dos conexiones a la vez", async () => {
    const { hub, conexion } = crear();
    const estados: string[] = [];
    conexion.alCambiarEstado((e) => estados.push(e));
    await Promise.all([conexion.conectar(), conexion.conectar()]);
    expect(hub.arranques).toBe(1);
    expect(estados).toEqual(["conectando", "conectada"]);
    expect(conexion.estado).toBe("conectada");
  });

  it("reconecta sola: reconectando → conectada", async () => {
    const { hub, conexion } = crear();
    await conexion.conectar();
    const estados: string[] = [];
    conexion.alCambiarEstado((e) => estados.push(e));
    hub.caeRed();
    expect(conexion.estado).toBe("reconectando");
    hub.vuelveRed();
    expect(estados).toEqual(["reconectando", "conectada"]);
  });

  it("si la reconexión automática se rinde, vuelve a intentar", async () => {
    const { hub, conexion } = crear();
    await conexion.conectar();
    hub.seRinde();
    expect(conexion.estado).toBe("desconectada");
    await jest.advanceTimersByTimeAsync(1000);
    expect(hub.arranques).toBe(2);
    expect(conexion.estado).toBe("conectada");
  });

  it("si el arranque falla, reintenta hasta que se pueda y se detiene con desconectar", async () => {
    const { hub, conexion } = crear();
    hub.falla = true;
    await conexion.conectar();
    expect(conexion.estado).toBe("desconectada");
    await jest.advanceTimersByTimeAsync(1000);
    expect(hub.arranques).toBe(2);
    hub.falla = false;
    await jest.advanceTimersByTimeAsync(1000);
    expect(conexion.estado).toBe("conectada");

    hub.seRinde();
    await conexion.desconectar();
    await jest.advanceTimersByTimeAsync(5000);
    expect(hub.arranques).toBe(3);
  });

  it("recibe mensajes en vivo y marca los propios", async () => {
    const { hub, conexion } = crear();
    const recibidos: [string, boolean][] = [];
    conexion.alRecibir((m) => recibidos.push([m.id, m.esMio]));
    hub.emitir("MensajeRecibido", {
      id: "a",
      conversacionId: "c1",
      autorId: "v1",
      texto: "Hola",
      enviadoEn: "2026-12-12T10:00:00Z",
    });
    hub.emitir("MensajeRecibido", {
      id: "b",
      conversacionId: "c1",
      autorId: "yo",
      texto: "Eco",
      enviadoEn: "2026-12-12T10:00:01Z",
    });
    hub.emitir("MensajeRecibido", { basura: true });
    await jest.advanceTimersByTimeAsync(0);
    expect(recibidos).toEqual([
      ["a", false],
      ["b", true],
    ]);
  });

  it("envía texto con EnviarMensaje solo si está conectada", async () => {
    const { hub, conexion } = crear();
    expect(await conexion.enviarTexto("c1", "Hola")).toEqual({
      ok: false,
      error: { tipo: "red" },
    });
    await conexion.conectar();
    const r = await conexion.enviarTexto("c1", "Hola");
    expect(hub.invocaciones).toEqual([["EnviarMensaje", "c1", "Hola"]]);
    expect(r.ok && r.value).toMatchObject({
      id: "m1",
      esMio: true,
      texto: "Hola",
    });
  });

  it("el error del hub se convierte en fallo", async () => {
    const { hub, conexion } = crear();
    await conexion.conectar();
    hub.invoke = async () => {
      throw new Error("HubException");
    };
    expect(await conexion.enviarTexto("c1", "Hola")).toEqual({
      ok: false,
      error: { tipo: "servidor" },
    });
  });

  it("el mensaje de una HubException llega a la persona", async () => {
    const { hub, conexion } = crear();
    await conexion.conectar();
    hub.invoke = async () => {
      throw new Error(
        "An unexpected error occurred invoking 'EnviarMensaje' on the server. HubException: El mensaje no puede superar 1000 caracteres.",
      );
    };
    expect(await conexion.enviarTexto("c1", "Hola")).toEqual({
      ok: false,
      error: {
        tipo: "invalido",
        mensaje: "El mensaje no puede superar 1000 caracteres.",
      },
    });
  });

  it("sube la foto por REST (campo archivo) y devuelve el mensaje", async () => {
    const { conexion, pedidas } = crear({
      status: 201,
      data: {
        id: "m2",
        conversacionId: "c1",
        autorId: "yo",
        fotoUrl: "http://f/x.jpg",
        enviadoEn: "2026-12-12T10:00:00Z",
      },
    });
    const r = await conexion.enviarFoto("c1", {
      uri: "file:///x.jpg",
      nombre: "x.jpg",
      mimeType: "image/jpeg",
      tamanoBytes: 10,
    });
    expect(pedidas[0]).toMatchObject({
      method: "POST",
      path: "/api/v1/conversaciones/c1/mensajes/foto",
    });
    expect(r.ok && r.value.fotoUrl).toBe("http://f/x.jpg");
  });

  it("foto rechazada por el servidor muestra su motivo", async () => {
    const { conexion } = crear({
      status: 413,
      data: { detail: "La imagen no puede superar los 5 MB." },
    });
    const r = await conexion.enviarFoto("c1", {
      uri: "u",
      nombre: "x.jpg",
      mimeType: "image/jpeg",
      tamanoBytes: 1,
    });
    expect(r).toEqual({
      ok: false,
      error: {
        tipo: "invalido",
        mensaje: "La imagen no puede superar los 5 MB.",
      },
    });
  });
});
