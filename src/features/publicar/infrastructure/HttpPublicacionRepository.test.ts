import {
  NetworkError,
  type HttpClient,
  type HttpRequest,
  type HttpResponse,
} from "../../../core/http/HttpClient";
import { construirNuevaPublicacion } from "../domain/services/construirNuevaPublicacion";
import { borradorCompleto, catalogosReales } from "../testing/borradorCompleto";
import {
  HttpPublicacionRepository,
  RUTA_PUBLICACIONES,
} from "./HttpPublicacionRepository";

class HttpFalso implements HttpClient {
  respuesta: HttpResponse = { status: 201, data: { id: "p-1" } };
  lanzarRed = false;
  ultima?: HttpRequest;
  async send<T = unknown>(request: HttpRequest): Promise<HttpResponse<T>> {
    this.ultima = request;
    if (this.lanzarRed) throw new NetworkError();
    return this.respuesta as HttpResponse<T>;
  }
}

function publicacion() {
  const res = construirNuevaPublicacion(borradorCompleto(), catalogosReales());
  if (!res.ok) throw new Error("el borrador de prueba debe ser válido");
  return res.value;
}

describe("HttpPublicacionRepository", () => {
  let http: HttpFalso;
  let repo: HttpPublicacionRepository;

  beforeEach(() => {
    http = new HttpFalso();
    repo = new HttpPublicacionRepository(http);
  });

  it("hace POST /api/v1/publicaciones con el DTO del contrato y devuelve el id", async () => {
    const res = await repo.crear(publicacion());

    expect(res).toEqual({ ok: true, value: { id: "p-1" } });
    expect(http.ultima?.method).toBe("POST");
    expect(http.ultima?.path).toBe(RUTA_PUBLICACIONES);
    expect(http.ultima?.body).toEqual({
      titulo: "Charizard",
      descripcion: "Impecable",
      categoriaId: 1,
      condicionDeclarada: "NM",
      detalleTcg: {
        juegoId: 1,
        setEdicion: "Base Set",
        idioma: "Español",
        graduada: false,
      },
      fotos: [
        { url: "https://cdn.test/frente.jpg", orden: 1, esReverso: false },
        { url: "https://cdn.test/reverso.jpg", orden: 2, esReverso: true },
      ],
      precio: 3500.5,
      modalidad: "Venta",
      metodosPago: ["Transferencia"],
      tipoEntrega: ["EnPersona"],
      costoEnvio: 0,
      ciudad: "Tegucigalpa",
    });
  });

  it("asigna cada error 400 a su paso según el campo", async () => {
    http.respuesta = {
      status: 400,
      data: {
        errors: {
          Precio: ["El precio debe ser mayor que 0."],
          "Fotos[0].Url": ["La URL de la foto no es válida."],
          Titulo: ["El título es obligatorio."],
          "DetalleTcg.JuegoId": ["El juego es obligatorio."],
        },
      },
    };

    const res = await repo.crear(publicacion());

    expect(res.ok).toBe(false);
    if (!res.ok && res.error.tipo === "validacion") {
      const porPaso = res.error.errores.map((e) => [e.campo, e.paso]);
      expect(porPaso).toEqual([
        ["Precio", 3],
        ["Fotos[0].Url", 2],
        ["Titulo", 1],
        ["DetalleTcg.JuegoId", 1],
      ]);
    }
  });

  it("mapea 401, 403, 422 y 500 a su tipo de fallo con el mensaje del servidor", async () => {
    http.respuesta = { status: 401, data: undefined };
    expect(await repo.crear(publicacion())).toEqual({
      ok: false,
      error: { tipo: "sesion" },
    });

    http.respuesta = { status: 403, data: { detail: "Verifique su cuenta." } };
    expect(await repo.crear(publicacion())).toEqual({
      ok: false,
      error: { tipo: "sinPermiso", mensaje: "Verifique su cuenta." },
    });

    http.respuesta = {
      status: 422,
      data: { detail: "Límite del plan Gratis." },
    };
    expect(await repo.crear(publicacion())).toEqual({
      ok: false,
      error: { tipo: "limite", mensaje: "Límite del plan Gratis." },
    });

    http.respuesta = { status: 500, data: undefined };
    const res = await repo.crear(publicacion());
    expect(!res.ok && res.error.tipo).toBe("servidor");
  });

  it("devuelve «red» si no hubo respuesta", async () => {
    http.lanzarRed = true;

    expect(await repo.crear(publicacion())).toEqual({
      ok: false,
      error: { tipo: "red" },
    });
  });
});
