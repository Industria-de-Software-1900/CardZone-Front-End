import {
  NetworkError,
  type HttpClient,
  type HttpRequest,
  type HttpResponse,
} from "../../../core/http/HttpClient";
import { HttpCuentaRepository } from "./HttpCuentaRepository";

class HttpFalso implements HttpClient {
  peticiones: HttpRequest[] = [];
  constructor(private readonly responder: () => Promise<HttpResponse>) {}
  async send<T>(request: HttpRequest): Promise<HttpResponse<T>> {
    this.peticiones.push(request);
    return (await this.responder()) as HttpResponse<T>;
  }
}

const crear = (status: number, data?: unknown) => {
  const http = new HttpFalso(async () => ({ status, data }));
  return { http, repo: new HttpCuentaRepository(http) };
};

describe("HttpCuentaRepository: verificación (HU-01.4)", () => {
  it("lee el estado de verificación", async () => {
    const { http, repo } = crear(200, {
      emailEnmascarado: "j***@mail.com",
      correoVerificado: true,
      telefonoEnmascarado: null,
      telefonoVerificado: false,
      puedePublicarYComprar: false,
    });
    expect(await repo.estadoVerificacion()).toEqual({
      ok: true,
      value: {
        correo: "j***@mail.com",
        correoVerificado: true,
        telefono: null,
        telefonoVerificado: false,
        puedePublicarYComprar: false,
      },
    });
    expect(http.peticiones[0]).toMatchObject({
      method: "GET",
      path: "/api/v1/verificacion/estado",
    });
  });

  it("envía el código por canal y manda el teléfono si se indica", async () => {
    const { http, repo } = crear(200, {
      canal: "telefono",
      destinoEnmascarado: "****-1234",
      reintentoDisponibleEnSegundos: 60,
    });
    expect(await repo.enviarCodigo("telefono", "99991234")).toEqual({
      ok: true,
      value: {
        canal: "telefono",
        destino: "****-1234",
        reintentoEnSegundos: 60,
      },
    });
    expect(http.peticiones[0]).toMatchObject({
      method: "POST",
      path: "/api/v1/verificacion/telefono/enviar",
      body: { telefono: "99991234" },
    });
  });

  it("429 al reenviar devuelve los segundos de espera", async () => {
    const { repo } = crear(429, {
      detail: "Debes esperar 42 segundos antes de solicitar un nuevo código.",
      segundosRestantes: 42,
    });
    expect(await repo.enviarCodigo("correo")).toEqual({
      ok: false,
      error: {
        tipo: "espera",
        mensaje:
          "Debes esperar 42 segundos antes de solicitar un nuevo código.",
        segundos: 42,
      },
    });
  });

  it("confirma el código y un código incorrecto trae el motivo", async () => {
    const bien = crear(200, {
      canal: "correo",
      verificado: true,
      correoVerificado: true,
      telefonoVerificado: false,
      puedePublicarYComprar: false,
    });
    expect(await bien.repo.confirmarCodigo("correo", "123456")).toEqual({
      ok: true,
      value: {
        correoVerificado: true,
        telefonoVerificado: false,
        puedePublicarYComprar: false,
      },
    });
    expect(bien.http.peticiones[0]).toMatchObject({
      path: "/api/v1/verificacion/correo/confirmar",
      body: { codigo: "123456" },
    });

    const mal = crear(400, {
      detail: "Código incorrecto. Te quedan 4 intento(s).",
    });
    expect(await mal.repo.confirmarCodigo("correo", "000000")).toEqual({
      ok: false,
      error: {
        tipo: "rechazado",
        mensaje: "Código incorrecto. Te quedan 4 intento(s).",
      },
    });
  });

  it("401 es sesión expirada y sin conexión es red", async () => {
    expect(await crear(401).repo.estadoVerificacion()).toEqual({
      ok: false,
      error: { tipo: "sesion" },
    });
    const repo = new HttpCuentaRepository(
      new HttpFalso(async () => {
        throw new NetworkError();
      }),
    );
    expect(await repo.estadoVerificacion()).toEqual({
      ok: false,
      error: { tipo: "red" },
    });
  });
});

describe("HttpCuentaRepository: recuperar contraseña (HU-01.3)", () => {
  it("pide el enlace con el correo", async () => {
    const { http, repo } = crear(202, { mensaje: "ok" });
    expect((await repo.solicitarRecuperacion("ana@mail.com")).ok).toBe(true);
    expect(http.peticiones[0]).toMatchObject({
      method: "POST",
      path: "/api/v1/auth/recuperar",
      body: { correo: "ana@mail.com" },
    });
  });

  it("restablece y distingue el token vencido de un error de validación", async () => {
    const datos = {
      correo: "a@b.com",
      token: "t",
      nuevaContrasena: "Clave1234",
    };
    const { http, repo } = crear(200, { mensaje: "ok" });
    expect((await repo.restablecerContrasena(datos)).ok).toBe(true);
    expect(http.peticiones[0]).toMatchObject({
      path: "/api/v1/auth/restablecer",
      body: datos,
    });

    const vencido = crear(400, { detail: "Invalid token." });
    expect(await vencido.repo.restablecerContrasena(datos)).toMatchObject({
      ok: false,
      error: { tipo: "enlace-invalido" },
    });

    const validacion = crear(400, {
      errors: { NuevaContrasena: ["La contraseña es muy corta."] },
    });
    expect(await validacion.repo.restablecerContrasena(datos)).toEqual({
      ok: false,
      error: { tipo: "rechazado", mensaje: "La contraseña es muy corta." },
    });
  });
});

describe("HttpCuentaRepository: perfil (HU-01.5)", () => {
  const perfil = {
    id: "u1",
    nombreUsuario: "ana_92",
    fotoUrl: null,
    ciudad: "Tegucigalpa",
    descripcion: null,
    plan: "Gratuito",
    fechaRegistro: "2025-01-15T10:00:00Z",
    promedioVendedor: 4.5,
    promedioComprador: null,
    ventasCompletadas: 3,
    anunciosActivos: [
      {
        id: "p1",
        titulo: "Charizard",
        precio: 1500,
        modalidad: "Venta",
        condicionDeclarada: "LP",
        condicionVerificada: "NM",
        ciudad: "Tegucigalpa",
        fotoPortadaUrl: "https://x/f.jpg",
        creadoEn: "2025-02-01T00:00:00Z",
      },
      { titulo: "sin id" },
    ],
  };

  it("lee el perfil público y descarta anuncios sin id", async () => {
    const { http, repo } = crear(200, perfil);
    const r = await repo.obtenerPerfil("u 1");
    expect(http.peticiones[0].path).toBe("/api/v1/usuarios/u%201/perfil");
    expect(r.ok && r.value).toMatchObject({
      id: "u1",
      nombreUsuario: "ana_92",
      descripcion: "",
      calificacion: 4.5,
      calificacionComprador: null,
      ventasCompletadas: 3,
      anuncios: [
        {
          id: "p1",
          titulo: "Charizard",
          precio: 1500,
          condicion: "NM",
          fotoUrl: "https://x/f.jpg",
        },
      ],
    });
    expect(r.ok && r.value.fechaRegistro?.getUTCFullYear()).toBe(2025);
  });

  it("404 es perfil no encontrado", async () => {
    expect(await crear(404).repo.obtenerPerfil("x")).toEqual({
      ok: false,
      error: { tipo: "no-encontrado" },
    });
  });

  it("actualiza con PUT /me y descripción vacía como null", async () => {
    const { http, repo } = crear(200, perfil);
    await repo.actualizarPerfil({
      nombreUsuario: " ana_92 ",
      ciudad: "Tegucigalpa",
      descripcion: "  ",
    });
    expect(http.peticiones[0]).toMatchObject({
      method: "PUT",
      path: "/api/v1/usuarios/me",
      body: {
        nombreUsuario: "ana_92",
        ciudad: "Tegucigalpa",
        descripcion: null,
      },
    });
  });

  it("sube la foto en el campo 'archivo' y devuelve la URL", async () => {
    const { http, repo } = crear(200, { fotoUrl: "https://x/yo.jpg" });
    const r = await repo.subirFoto({
      uri: "file:///yo.jpg",
      nombre: "yo.jpg",
      mimeType: "image/jpeg",
    });
    expect(r).toEqual({ ok: true, value: "https://x/yo.jpg" });
    expect(http.peticiones[0].path).toBe("/api/v1/usuarios/me/foto");
    expect(http.peticiones[0].body).toBeInstanceOf(FormData);
  });
});
