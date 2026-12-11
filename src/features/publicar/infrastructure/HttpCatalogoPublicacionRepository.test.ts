import {
  NetworkError,
  type HttpClient,
  type HttpRequest,
  type HttpResponse,
} from "../../../core/http/HttpClient";
import {
  HttpCatalogoPublicacionRepository,
  RUTA_CATALOGOS,
} from "./HttpCatalogoPublicacionRepository";

class MockHttpClient implements HttpClient {
  respuesta: HttpResponse = { status: 200, data: {} };
  debeLanzarRed = false;
  ultimaRequest?: HttpRequest;

  async send<T = unknown>(request: HttpRequest): Promise<HttpResponse<T>> {
    this.ultimaRequest = request;
    if (this.debeLanzarRed) throw new NetworkError();
    return this.respuesta as HttpResponse<T>;
  }
}

describe("HttpCatalogoPublicacionRepository", () => {
  let mockHttp: MockHttpClient;
  let repo: HttpCatalogoPublicacionRepository;

  beforeEach(() => {
    mockHttp = new MockHttpClient();
    repo = new HttpCatalogoPublicacionRepository(mockHttp);
  });

  it("consulta GET /api/v1/catalogos y mapea listas camelCase", async () => {
    mockHttp.respuesta = {
      status: 200,
      data: {
        categorias: [
          {
            id: 1,
            codigo: "cartas-tcg",
            nombre: "Cartas TCG",
            tipo: "Carta",
            orden: 1,
          },
        ],
        juegos: [{ id: "j1", nombre: "Pokémon" }],
        idiomas: [{ id: "i1", nombre: "Español" }],
        guiaCondiciones: {
          Carta: [
            { tipo: "Carta", codigo: "NM", nombre: "Near Mint", orden: 1 },
          ],
          Videojuego: [
            {
              tipo: "Videojuego",
              codigo: "CIB",
              nombre: "Completo en caja",
              orden: 2,
            },
          ],
        },
        plataformas: [{ id: "p1", nombre: "Nintendo Switch" }],
        regiones: [{ id: "r1", nombre: "NTSC-U" }],
        contenidos: [{ id: "ct1", nombre: "Completo en caja" }],
      },
    };

    const res = await repo.obtenerCatalogos();

    expect(mockHttp.ultimaRequest).toEqual({
      method: "GET",
      path: RUTA_CATALOGOS,
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value.juegos).toEqual([{ id: "j1", etiqueta: "Pokémon" }]);
      expect(res.value.idiomas).toEqual([{ id: "i1", etiqueta: "Español" }]);
      expect(res.value.categorias).toEqual([
        { id: 1, codigo: "cartas-tcg", tipo: "Carta", orden: 1 },
      ]);
      expect(res.value.condicionesCarta).toEqual([
        { id: "NM", etiqueta: "Near Mint" },
      ]);
      expect(res.value.condicionesVideojuego).toEqual([
        { id: "CIB", etiqueta: "Completo en caja" },
      ]);
      expect(res.value.plataformas).toEqual([
        { id: "p1", etiqueta: "Nintendo Switch" },
      ]);
      expect(res.value.regiones).toEqual([{ id: "r1", etiqueta: "NTSC-U" }]);
      expect(res.value.contenidos).toEqual([
        { id: "ct1", etiqueta: "Completo en caja" },
      ]);
    }
  });

  it("soporta respuesta envuelta en data y claves PascalCase", async () => {
    mockHttp.respuesta = {
      status: 200,
      data: {
        data: {
          Juegos: [{ Id: 10, Nombre: "Yu-Gi-Oh!" }],
          GuiaCondiciones: {
            Carta: [{ codigo: "LP", nombre: "Lightly Played" }],
          },
        },
      },
    };

    const res = await repo.obtenerCatalogos();

    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value.juegos).toEqual([{ id: "10", etiqueta: "Yu-Gi-Oh!" }]);
      expect(res.value.condicionesCarta).toEqual([
        { id: "LP", etiqueta: "Lightly Played" },
      ]);
    }
  });

  it("retorna fallo de red ante NetworkError", async () => {
    mockHttp.debeLanzarRed = true;

    const res = await repo.obtenerCatalogos();

    expect(res).toEqual({ ok: false, error: "red" });
  });

  it("retorna fallo de servidor ante estado 500 o payload vacío", async () => {
    mockHttp.respuesta = { status: 500, data: {} };
    expect(await repo.obtenerCatalogos()).toEqual({
      ok: false,
      error: "servidor",
    });

    mockHttp.respuesta = { status: 200, data: {} };
    expect(await repo.obtenerCatalogos()).toEqual({
      ok: false,
      error: "servidor",
    });
  });
});
