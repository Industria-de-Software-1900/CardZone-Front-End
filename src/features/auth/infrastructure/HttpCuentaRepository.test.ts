import {
  HttpClient,
  HttpRequest,
  HttpResponse,
  NetworkError,
} from "../../../core/http/HttpClient";
import type { NuevaCuenta } from "../domain/entities/Registro";
import { HttpCiudadRepository } from "./HttpCiudadRepository";
import { HttpCuentaRepository } from "./HttpCuentaRepository";

class ClienteHttpFalso implements HttpClient {
  ultima?: HttpRequest;
  constructor(private readonly respuesta: HttpResponse | Error) {}
  async send<T>(request: HttpRequest): Promise<HttpResponse<T>> {
    this.ultima = request;
    if (this.respuesta instanceof Error) throw this.respuesta;
    return this.respuesta as HttpResponse<T>;
  }
}

const cuenta: NuevaCuenta = {
  usuario: "Carlos_99",
  correo: "carlos@mail.com",
  telefono: "+50499991234",
  ciudad: { id: "c1", nombre: "La Ceiba", departamento: "Atlántida" },
  contrasena: "Clave1234",
};

const registrar = (respuesta: HttpResponse | Error) => {
  const http = new ClienteHttpFalso(respuesta);
  return { http, promesa: new HttpCuentaRepository(http).registrar(cuenta) };
};

describe("HttpCuentaRepository", () => {
  it("envía el contrato exacto del back (incluida la clave «contraseña»)", async () => {
    const { http, promesa } = registrar({ status: 201, data: { id: "g-1" } });
    await promesa;

    expect(http.ultima?.method).toBe("POST");
    expect(http.ultima?.path).toBe("/api/v1/auth/registro");
    expect(http.ultima?.body).toEqual({
      usuario: "Carlos_99",
      correo: "carlos@mail.com",
      contraseña: "Clave1234",
      ciudad: "La Ceiba",
      telefono: "+50499991234",
    });
  });

  it("201 con id -> cuenta creada", async () => {
    const { promesa } = registrar({ status: 201, data: { id: "g-1" } });
    expect(await promesa).toEqual({ ok: true, value: { id: "g-1" } });
  });

  it("2xx sin id -> inesperado", async () => {
    const { promesa } = registrar({ status: 200, data: {} });
    expect(await promesa).toEqual({ ok: false, error: { tipo: "inesperado" } });
  });

  it("409 con errores por campo -> muestra el mensaje del back en ese campo", async () => {
    const { promesa } = registrar({
      status: 409,
      data: { errors: { Correo: ["El correo ya existe"] } },
    });
    expect(await promesa).toMatchObject({
      ok: false,
      error: { tipo: "conflicto", errores: { correo: "El correo ya existe" } },
    });
  });

  it("409 con solo texto -> deduce el campo repetido", async () => {
    const { promesa } = registrar({
      status: 409,
      data: { detail: "El nombre de usuario ya está en uso" },
    });
    expect(await promesa).toMatchObject({
      ok: false,
      error: {
        tipo: "conflicto",
        errores: { usuario: "Este nombre de usuario ya está en uso" },
      },
    });
  });

  it("409 sin pistas -> conflicto sin campo (la UI muestra un mensaje general)", async () => {
    const { promesa } = registrar({ status: 409, data: undefined });
    expect(await promesa).toMatchObject({
      ok: false,
      error: { tipo: "conflicto", errores: {} },
    });
  });

  it("400 con errores por campo (incluye la clave «contraseña») -> validación", async () => {
    const { promesa } = registrar({
      status: 400,
      data: { errors: { contraseña: ["Muy débil"], Telefono: "Inválido" } },
    });
    expect(await promesa).toMatchObject({
      ok: false,
      error: {
        tipo: "validacion",
        errores: { contrasena: "Muy débil", telefono: "Inválido" },
      },
    });
  });

  it.each([
    [429, "limite"],
    [500, "servidor"],
    [503, "servidor"],
    [404, "inesperado"],
  ])("status %i -> %s", async (status, tipo) => {
    const { promesa } = registrar({ status, data: undefined });
    expect(await promesa).toEqual({ ok: false, error: { tipo } });
  });

  it("sin conexión -> red", async () => {
    const { promesa } = registrar(new NetworkError());
    expect(await promesa).toEqual({ ok: false, error: { tipo: "red" } });
  });
});

describe("HttpCiudadRepository", () => {
  it("lista las ciudades y descarta elementos mal formados", async () => {
    const http = new ClienteHttpFalso({
      status: 200,
      data: [
        { id: "c1", nombre: "La Ceiba", departamento: "Atlántida" },
        { nombre: "sin id" },
        null,
      ],
    });
    const resultado = await new HttpCiudadRepository(http).listar();
    expect(resultado).toEqual({
      ok: true,
      value: [{ id: "c1", nombre: "La Ceiba", departamento: "Atlántida" }],
    });
  });

  it("error del servidor y sin red", async () => {
    expect(
      await new HttpCiudadRepository(
        new ClienteHttpFalso({ status: 500, data: undefined }),
      ).listar(),
    ).toEqual({
      ok: false,
      error: "servidor",
    });
    expect(
      await new HttpCiudadRepository(
        new ClienteHttpFalso(new NetworkError()),
      ).listar(),
    ).toEqual({
      ok: false,
      error: "red",
    });
  });
});
