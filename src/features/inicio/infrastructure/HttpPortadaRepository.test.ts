import {
  NetworkError,
  type HttpClient,
  type HttpRequest,
  type HttpResponse,
} from "../../../core/http/HttpClient";
import {
  HttpPortadaRepository,
  RUTA_BUSQUEDA,
  RUTA_CATALOGOS,
} from "./HttpPortadaRepository";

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

describe("HttpPortadaRepository", () => {
  let http: HttpFalso;
  let repo: HttpPortadaRepository;
  beforeEach(() => {
    http = new HttpFalso();
    repo = new HttpPortadaRepository(http);
  });

  it("lee las categorías de /catalogos en el orden del backend", async () => {
    http.respuesta = {
      status: 200,
      data: {
        categorias: [
          { id: 2, nombre: "Videojuegos", orden: 2 },
          { id: 1, nombre: "Cartas TCG", orden: 1 },
          { id: 9, nombre: "" },
        ],
      },
    };

    const res = await repo.obtenerCategorias();

    expect(http.ultima?.path).toBe(RUTA_CATALOGOS);
    expect(res.ok && res.value).toEqual([
      { id: 1, nombre: "Cartas TCG" },
      { id: 2, nombre: "Videojuegos" },
    ]);
  });

  it("pide los más recientes de la categoría y mapea los anuncios", async () => {
    http.respuesta = {
      status: 200,
      data: {
        items: [
          {
            id: "p1",
            titulo: "Charizard",
            precio: 3500,
            condicionDeclarada: "LP",
            condicionVerificada: "NM",
            ciudad: "Tegucigalpa",
            fotoPrincipal: "https://x/1.jpg",
            vendedor: { identidadVerificada: true },
          },
          {
            id: "p2",
            titulo: "Solo trade",
            precio: null,
            condicionDeclarada: "NM",
          },
          { titulo: "sin id" },
        ],
      },
    };

    const res = await repo.obtenerRecientes(1, 10);

    expect(http.ultima?.path).toBe(
      `${RUTA_BUSQUEDA}?Categoria=1&Orden=fecha&Pagina=1&Tamano=10`,
    );
    expect(res.ok && res.value).toEqual([
      {
        id: "p1",
        titulo: "Charizard",
        precio: 3500,
        condicion: "NM",
        ciudad: "Tegucigalpa",
        fotoPrincipal: "https://x/1.jpg",
        vendedorVerificado: true,
      },
      {
        id: "p2",
        titulo: "Solo trade",
        precio: null,
        condicion: "NM",
        ciudad: "",
        fotoPrincipal: null,
        vendedorVerificado: false,
      },
    ]);
  });

  it("distingue falla de red y de servidor", async () => {
    http.respuesta = { status: 500, data: undefined };
    const servidor = await repo.obtenerRecientes(1, 10);
    expect(!servidor.ok && servidor.error.tipo).toBe("servidor");

    http.lanzarRed = true;
    const red = await repo.obtenerCategorias();
    expect(!red.ok && red.error.tipo).toBe("red");
  });
});
