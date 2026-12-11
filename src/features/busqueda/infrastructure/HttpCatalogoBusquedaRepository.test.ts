import {
  NetworkError,
  type HttpClient,
  type HttpRequest,
  type HttpResponse,
} from "../../../core/http/HttpClient";
import {
  HttpCatalogoBusquedaRepository,
  RUTA_CATALOGOS,
  RUTA_CIUDADES,
} from "./HttpCatalogoBusquedaRepository";

class HttpFalso implements HttpClient {
  respuestas = new Map<string, HttpResponse>();
  lanzarRed = false;
  rutas: string[] = [];
  async send<T = unknown>(request: HttpRequest): Promise<HttpResponse<T>> {
    this.rutas.push(request.path);
    if (this.lanzarRed) throw new NetworkError();
    const respuesta = this.respuestas.get(request.path) ?? {
      status: 500,
      data: undefined,
    };
    return respuesta as HttpResponse<T>;
  }
}

const CATALOGOS = {
  categorias: [
    { id: 1, codigo: "cartas-tcg", nombre: "Cartas TCG", tipo: "Carta" },
    { id: 2, codigo: "videojuegos", nombre: "Videojuegos", tipo: "Videojuego" },
  ],
  juegos: [{ id: 3, nombre: "Pokémon" }],
  plataformas: [{ id: 9, nombre: "PlayStation 5" }],
  guiaCondiciones: {
    Carta: [{ codigo: "NM", nombre: "Casi nueva" }],
    Videojuego: [
      { codigo: "NM", nombre: "Casi nueva" },
      { codigo: "CIB", nombre: "Completo en caja" },
    ],
  },
};

describe("HttpCatalogoBusquedaRepository", () => {
  let http: HttpFalso;
  let repo: HttpCatalogoBusquedaRepository;

  beforeEach(() => {
    http = new HttpFalso();
    repo = new HttpCatalogoBusquedaRepository(http);
  });

  it("une catálogos y ciudades, sin repetir condiciones", async () => {
    http.respuestas.set(RUTA_CATALOGOS, { status: 200, data: CATALOGOS });
    http.respuestas.set(RUTA_CIUDADES, {
      status: 200,
      data: [
        { id: "1", nombre: "Tegucigalpa", departamento: "Francisco Morazán" },
        { id: "2", nombre: "San Pedro Sula", departamento: "Cortés" },
      ],
    });

    const res = await repo.obtener();

    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value.categorias).toEqual([
        { id: 1, nombre: "Cartas TCG", tipo: "Carta" },
        { id: 2, nombre: "Videojuegos", tipo: "Videojuego" },
      ]);
      expect(res.value.juegos).toEqual([{ id: 3, nombre: "Pokémon" }]);
      expect(res.value.plataformas).toEqual([
        { id: 9, nombre: "PlayStation 5" },
      ]);
      expect(res.value.condiciones.map((c) => c.codigo)).toEqual(["NM", "CIB"]);
      expect(res.value.ciudades).toEqual(["Tegucigalpa", "San Pedro Sula"]);
    }
  });

  it("si fallan las ciudades, el panel igual funciona sin ellas", async () => {
    http.respuestas.set(RUTA_CATALOGOS, { status: 200, data: CATALOGOS });

    const res = await repo.obtener();

    expect(res.ok && res.value.ciudades).toEqual([]);
  });

  it("falla con «servidor» si los catálogos no responden 200", async () => {
    const res = await repo.obtener();
    expect(!res.ok && res.error.tipo).toBe("servidor");
  });

  it("falla con «red» si no hay conexión", async () => {
    http.lanzarRed = true;
    const res = await repo.obtener();
    expect(!res.ok && res.error.tipo).toBe("red");
  });
});
