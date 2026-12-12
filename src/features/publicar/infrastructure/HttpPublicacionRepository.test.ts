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

  describe("edición", () => {
    it("obtenerParaEditar hace GET /{id} y devuelve el borrador", async () => {
      http.respuesta = {
        status: 200,
        data: {
          id: "p-1",
          titulo: "Charizard",
          categoria: { id: 1, tipo: "Carta" },
          condicionDeclarada: "NM",
          modalidad: "Venta",
          precio: 100,
          fotos: [],
          detalleTcg: { juegoId: 1, setEdicion: "S", idioma: "Español" },
        },
      };
      const res = await repo.obtenerParaEditar("p-1");
      expect(http.ultima?.method).toBe("GET");
      expect(http.ultima?.path).toBe(`${RUTA_PUBLICACIONES}/p-1`);
      expect(res.ok && res.value.edicion).toEqual({
        id: "p-1",
        categoriaId: 1,
      });
    });

    it("obtenerParaEditar mapea 404 y 401", async () => {
      http.respuesta = { status: 404, data: undefined };
      expect(await repo.obtenerParaEditar("p-1")).toEqual({
        ok: false,
        error: { tipo: "noEncontrada" },
      });
      http.respuesta = { status: 401, data: undefined };
      expect(await repo.obtenerParaEditar("p-1")).toEqual({
        ok: false,
        error: { tipo: "sesion" },
      });
    });

    it("editar hace PUT /{id} con el mismo cuerpo que crear", async () => {
      http.respuesta = { status: 204, data: undefined };
      const res = await repo.editar("p-1", publicacion());
      expect(res.ok).toBe(true);
      expect(http.ultima?.method).toBe("PUT");
      expect(http.ultima?.path).toBe(`${RUTA_PUBLICACIONES}/p-1`);
      expect(http.ultima?.body).toMatchObject({
        titulo: "Charizard",
        categoriaId: 1,
      });
    });

    it("editar reparte los errores 400 por paso y muestra el 409 del servidor", async () => {
      http.respuesta = {
        status: 400,
        data: { errors: { Precio: ["Precio inválido"] } },
      };
      const invalida = await repo.editar("p-1", publicacion());
      expect(invalida).toEqual({
        ok: false,
        error: {
          tipo: "validacion",
          errores: [{ campo: "Precio", paso: 3, mensaje: "Precio inválido" }],
        },
      });

      http.respuesta = {
        status: 409,
        data: { detail: "Hay un pedido en curso." },
      };
      expect(await repo.editar("p-1", publicacion())).toEqual({
        ok: false,
        error: { tipo: "conflicto", mensaje: "Hay un pedido en curso." },
      });
    });

    it("editar sin red devuelve red", async () => {
      http.lanzarRed = true;
      expect(await repo.editar("p-1", publicacion())).toEqual({
        ok: false,
        error: { tipo: "red" },
      });
    });
  });
});
