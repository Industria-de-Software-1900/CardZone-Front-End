import {
  NetworkError,
  type HttpClient,
  type HttpRequest,
  type HttpResponse,
} from "../../../core/http/HttpClient";
import { FILTROS_VACIOS } from "../domain/entities/FiltrosBusqueda";
import { HttpPublicacionesRepository } from "./HttpPublicacionesRepository";
import { ListaDeseosLocal, type AlmacenClaveValor } from "./ListaDeseosLocal";

class HttpFalso implements HttpClient {
  peticiones: HttpRequest[] = [];
  constructor(private readonly responder: () => Promise<HttpResponse>) {}
  async send<T>(request: HttpRequest): Promise<HttpResponse<T>> {
    this.peticiones.push(request);
    return (await this.responder()) as HttpResponse<T>;
  }
}

const repo = (responder: () => Promise<HttpResponse>) => {
  const http = new HttpFalso(responder);
  return { http, repo: new HttpPublicacionesRepository(http) };
};

describe("HttpPublicacionesRepository", () => {
  it("busca con GET y los filtros en el query string", async () => {
    const { http, repo: r } = repo(async () => ({
      status: 200,
      data: { items: [], pagina: 1, tamanoPagina: 20, total: 0 },
    }));
    const resultado = await r.buscar(
      { ...FILTROS_VACIOS, q: "mario", orden: "fecha" },
      1,
      20,
    );
    expect(resultado.ok).toBe(true);
    expect(http.peticiones[0]).toEqual({
      method: "GET",
      path: "/api/v1/publicaciones/buscar?q=mario&orden=fecha&pagina=1&tamano=20",
    });
  });

  it("404 en el detalle -> no-encontrada", async () => {
    const { http, repo: r } = repo(async () => ({
      status: 404,
      data: undefined,
    }));
    expect(await r.obtenerDetalle("abc")).toEqual({
      ok: false,
      error: "no-encontrada",
    });
    expect(http.peticiones[0]?.path).toBe("/api/v1/publicaciones/abc");
  });

  it("respuesta con forma inesperada -> servidor", async () => {
    const { repo: r } = repo(async () => ({ status: 200, data: "<html>" }));
    expect(await r.obtenerPortada()).toEqual({ ok: false, error: "servidor" });
  });

  it("sin conexión -> red", async () => {
    const { repo: r } = repo(async () => {
      throw new NetworkError();
    });
    expect(await r.obtenerSimilares("x")).toEqual({ ok: false, error: "red" });
  });
});

describe("ListaDeseosLocal", () => {
  class AlmacenMemoria implements AlmacenClaveValor {
    datos = new Map<string, string>();
    async getItem(k: string) {
      return this.datos.get(k) ?? null;
    }
    async setItem(k: string, v: string) {
      this.datos.set(k, v);
    }
  }

  it("agrega, consulta y quita una publicación", async () => {
    const lista = new ListaDeseosLocal(new AlmacenMemoria());
    expect(await lista.contiene("p1")).toBe(false);
    expect(await lista.alternar("p1")).toBe(true);
    expect(await lista.contiene("p1")).toBe(true);
    expect(await lista.alternar("p1")).toBe(false);
    expect(await lista.contiene("p1")).toBe(false);
  });

  it("tolera datos corruptos en el almacenamiento", async () => {
    const almacen = new AlmacenMemoria();
    almacen.datos.set("cardzone.listaDeseos", "{no es json");
    const lista = new ListaDeseosLocal(almacen);
    expect(await lista.contiene("p1")).toBe(false);
    expect(await lista.alternar("p1")).toBe(true);
  });
});
