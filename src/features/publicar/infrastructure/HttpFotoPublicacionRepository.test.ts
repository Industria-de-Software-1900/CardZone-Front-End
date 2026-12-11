import {
  NetworkError,
  type HttpClient,
  type HttpRequest,
  type HttpResponse,
} from "../../../core/http/HttpClient";
import type { ArchivoFoto } from "../domain/entities/FotoPublicacion";
import {
  HttpFotoPublicacionRepository,
  RUTA_FOTOS_PUBLICACION,
} from "./HttpFotoPublicacionRepository";

class HttpFalso implements HttpClient {
  peticiones: HttpRequest[] = [];
  constructor(private readonly responder: () => Promise<HttpResponse>) {}
  async send<T>(request: HttpRequest): Promise<HttpResponse<T>> {
    this.peticiones.push(request);
    return (await this.responder()) as HttpResponse<T>;
  }
}

const archivo: ArchivoFoto = {
  uri: "file:///frente.jpg",
  nombre: "frente.jpg",
  mimeType: "image/jpeg",
  tamanoBytes: 2048,
};

describe("HttpFotoPublicacionRepository", () => {
  it("envía la foto como multipart y devuelve la URL", async () => {
    const http = new HttpFalso(async () => ({
      status: 200,
      data: { fotos: [{ orden: 1, url: "https://cdn.test/frente.jpg" }] },
    }));

    const resultado = await new HttpFotoPublicacionRepository(http).subir(
      archivo,
    );

    expect(resultado).toEqual({
      ok: true,
      value: "https://cdn.test/frente.jpg",
    });
    expect(http.peticiones[0]?.method).toBe("POST");
    expect(http.peticiones[0]?.path).toBe(RUTA_FOTOS_PUBLICACION);
    expect(http.peticiones[0]?.body).toBeInstanceOf(FormData);
  });

  it("envía el archivo en el campo «archivos» que lee el backend", async () => {
    const http = new HttpFalso(async () => ({
      status: 200,
      data: { fotos: [{ orden: 1, url: "https://cdn.test/a.jpg" }] },
    }));
    await new HttpFotoPublicacionRepository(http).subir(archivo);

    const cuerpo = http.peticiones[0]?.body;
    expect(cuerpo).toBeInstanceOf(FormData);
    if (cuerpo instanceof FormData) {
      expect([...cuerpo.keys()]).toEqual(["archivos"]);
    }
  });

  it("400 -> muestra el motivo de `errors` y no el detalle genérico", async () => {
    const http = new HttpFalso(async () => ({
      status: 400,
      data: {
        detail: "Uno o más campos no cumplen con las reglas requeridas.",
        errors: { "Archivos[0]": ["frente.jpg: formato no permitido."] },
      },
    }));
    const resultado = await new HttpFotoPublicacionRepository(http).subir(
      archivo,
    );
    expect(resultado).toEqual({
      ok: false,
      error: {
        tipo: "rechazada",
        mensaje: "frente.jpg: formato no permitido.",
      },
    });
  });

  it("422 con ProblemDetails -> rechazada con el detalle del servidor", async () => {
    const http = new HttpFalso(async () => ({
      status: 422,
      data: { detail: "Formato no permitido." },
    }));
    const resultado = await new HttpFotoPublicacionRepository(http).subir(
      archivo,
    );
    expect(resultado).toEqual({
      ok: false,
      error: { tipo: "rechazada", mensaje: "Formato no permitido." },
    });
  });

  it("413 sin detalle -> mensaje de tamaño", async () => {
    const http = new HttpFalso(async () => ({ status: 413, data: undefined }));
    const resultado = await new HttpFotoPublicacionRepository(http).subir(
      archivo,
    );
    expect(resultado).toEqual({
      ok: false,
      error: {
        tipo: "rechazada",
        mensaje: "La imagen no puede superar los 5 MB.",
      },
    });
  });

  it("200 sin URL o 500 -> servidor", async () => {
    const sinUrl = new HttpFalso(async () => ({ status: 200, data: {} }));
    const caido = new HttpFalso(async () => ({ status: 500, data: undefined }));
    expect(
      await new HttpFotoPublicacionRepository(sinUrl).subir(archivo),
    ).toEqual({ ok: false, error: { tipo: "servidor" } });
    expect(
      await new HttpFotoPublicacionRepository(caido).subir(archivo),
    ).toEqual({ ok: false, error: { tipo: "servidor" } });
  });

  it("sin respuesta -> red", async () => {
    const http = new HttpFalso(async () => {
      throw new NetworkError();
    });
    expect(
      await new HttpFotoPublicacionRepository(http).subir(archivo),
    ).toEqual({
      ok: false,
      error: { tipo: "red" },
    });
  });
});
