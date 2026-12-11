import {
  NetworkError,
  type HttpClient,
  type HttpRequest,
  type HttpResponse,
} from "../../../core/http/HttpClient";
import {
  crearFiltrosBusqueda,
  SIN_FILTROS,
} from "../domain/entities/FiltrosBusqueda";
import {
  HttpBusquedaRepository,
  RUTA_BUSQUEDA,
} from "./HttpBusquedaRepository";
import { aQueryBusqueda } from "./mappers/busquedaMapper";

class HttpFalso implements HttpClient {
  respuesta: HttpResponse = { status: 200, data: {} };
  lanzarRed = false;
  ultima?: HttpRequest;
  async send<T = unknown>(request: HttpRequest): Promise<HttpResponse<T>> {
    this.ultima = request;
    if (this.lanzarRed) throw new NetworkError();
    return this.respuesta as HttpResponse<T>;
  }
}

describe("aQueryBusqueda", () => {
  it("codifica el texto y envía página y tamaño", () => {
    expect(aQueryBusqueda(crearFiltrosBusqueda("pokémon & más", 2))).toBe(
      "Q=pok%C3%A9mon%20%26%20m%C3%A1s&Pagina=2&Tamano=20",
    );
  });

  it("envía todos los filtros con los nombres del contrato", () => {
    expect(
      aQueryBusqueda(
        crearFiltrosBusqueda("pikachu", 1, {
          categoria: 1,
          juego: 3,
          plataforma: 9,
          condicion: "NM",
          precioMin: 100,
          precioMax: 3500.5,
          ciudad: "San Pedro Sula",
          soloVerificados: true,
          orden: "precio_asc",
        }),
      ),
    ).toBe(
      "Q=pikachu&Categoria=1&Juego=3&Plataforma=9&Condicion=NM&PrecioMin=100&PrecioMax=3500.5&Ciudad=San%20Pedro%20Sula&SoloVerificados=true&Orden=precio_asc&Pagina=1&Tamano=20",
    );
  });

  it("omite los filtros vacíos, el orden por defecto y solo-verificados apagado", () => {
    expect(aQueryBusqueda(crearFiltrosBusqueda("", 1, SIN_FILTROS))).toBe(
      "Pagina=1&Tamano=20",
    );
  });

  it("omite Q cuando el texto está vacío", () => {
    expect(aQueryBusqueda(crearFiltrosBusqueda(""))).toBe("Pagina=1&Tamano=20");
  });
});

describe("HttpBusquedaRepository", () => {
  let http: HttpFalso;
  let repo: HttpBusquedaRepository;

  beforeEach(() => {
    http = new HttpFalso();
    repo = new HttpBusquedaRepository(http);
  });

  it("hace GET /api/v1/publicaciones/buscar y mapea la respuesta", async () => {
    http.respuesta = {
      status: 200,
      data: {
        items: [
          {
            id: "11111111-1111-1111-1111-111111111111",
            titulo: "Charizard",
            precio: 3500,
            modalidad: "Venta",
            condicionDeclarada: "NM",
            condicionVerificada: null,
            ciudad: "Tegucigalpa",
            fotoPrincipal: "https://cdn.test/c.jpg",
            creadoEn: "2026-12-01T10:00:00Z",
            vendedor: {
              id: "v1",
              nombreUsuario: "carlos",
              promedioVendedor: 4.8,
              identidadVerificada: true,
            },
          },
          { titulo: "sin id se descarta" },
        ],
        pagina: 1,
        tamanoPagina: 20,
        total: 41,
      },
    };

    const res = await repo.buscar(crearFiltrosBusqueda("charizard"));

    expect(http.ultima?.method).toBe("GET");
    expect(http.ultima?.path).toBe(
      `${RUTA_BUSQUEDA}?Q=charizard&Pagina=1&Tamano=20`,
    );
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value.total).toBe(41);
      expect(res.value.items).toHaveLength(1);
      expect(res.value.items[0]).toMatchObject({
        titulo: "Charizard",
        precio: 3500,
        fotoPrincipal: "https://cdn.test/c.jpg",
        vendedor: {
          nombreUsuario: "carlos",
          promedio: 4.8,
          identidadVerificada: true,
        },
      });
    }
  });

  it("acepta precio y campos nulos (anuncio de trade sin foto)", async () => {
    http.respuesta = {
      status: 200,
      data: {
        items: [{ id: "x", titulo: null, precio: null, fotoPrincipal: null }],
      },
    };

    const res = await repo.buscar(crearFiltrosBusqueda(""));

    expect(res.ok && res.value.items[0]?.precio).toBeNull();
    expect(res.ok && res.value.items[0]?.fotoPrincipal).toBeNull();
  });

  it("400 -> validación con el mensaje del servidor", async () => {
    http.respuesta = {
      status: 400,
      data: {
        errors: {
          Q: ["El texto de búsqueda no puede exceder los 100 caracteres."],
        },
      },
    };

    expect(await repo.buscar(crearFiltrosBusqueda("x"))).toEqual({
      ok: false,
      error: {
        tipo: "validacion",
        mensaje: "El texto de búsqueda no puede exceder los 100 caracteres.",
      },
    });
  });

  it("500 -> servidor, y sin respuesta -> red", async () => {
    http.respuesta = { status: 500, data: undefined };
    expect(await repo.buscar(crearFiltrosBusqueda("x"))).toEqual({
      ok: false,
      error: { tipo: "servidor" },
    });

    http.lanzarRed = true;
    expect(await repo.buscar(crearFiltrosBusqueda("x"))).toEqual({
      ok: false,
      error: { tipo: "red" },
    });
  });
});
