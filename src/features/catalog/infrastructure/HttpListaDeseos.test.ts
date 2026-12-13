import {
  NetworkError,
  type HttpClient,
  type HttpRequest,
  type HttpResponse,
} from "../../../core/http/HttpClient";
import { HttpListaDeseos } from "./HttpListaDeseos";

const crear = (responder: (r: HttpRequest) => Promise<HttpResponse>) => {
  const peticiones: HttpRequest[] = [];
  const http: HttpClient = {
    async send<T>(r: HttpRequest) {
      peticiones.push(r);
      return (await responder(r)) as HttpResponse<T>;
    },
  };
  return { peticiones, lista: new HttpListaDeseos(http) };
};

const pagina = (ids: string[]) => ({
  status: 200,
  data: {
    items: ids.map((publicacionId) => ({ publicacionId })),
    total: ids.length,
  },
});

describe("HttpListaDeseos", () => {
  it("contiene: encuentra el anuncio en la lista de la cuenta", async () => {
    const { lista } = crear(async () => pagina(["a", "b"]));
    expect(await lista.contiene("b")).toBe(true);
    expect(await lista.contiene("z")).toBe(false);
  });

  it("alternar agrega con PUT si no estaba", async () => {
    const { lista, peticiones } = crear(async (r) =>
      r.method === "GET" ? pagina([]) : { status: 204, data: undefined },
    );
    expect(await lista.alternar("a")).toBe(true);
    expect(peticiones.at(-1)).toEqual({
      method: "PUT",
      path: "/api/v1/deseos/a",
    });
  });

  it("alternar quita con DELETE si estaba", async () => {
    const { lista, peticiones } = crear(async (r) =>
      r.method === "GET" ? pagina(["a"]) : { status: 204, data: undefined },
    );
    expect(await lista.alternar("a")).toBe(false);
    expect(peticiones.at(-1)?.method).toBe("DELETE");
  });

  it("si falla, el corazón se queda como estaba", async () => {
    const { lista } = crear(async (r) =>
      r.method === "GET" ? pagina(["a"]) : { status: 500, data: undefined },
    );
    expect(await lista.alternar("a")).toBe(true);

    const sinRed = crear(async () => {
      throw new NetworkError();
    }).lista;
    expect(await sinRed.contiene("a")).toBe(false);
  });
});
