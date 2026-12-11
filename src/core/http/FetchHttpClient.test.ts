import { FetchHttpClient } from "./FetchHttpClient";
import { NetworkError } from "./HttpClient";

describe("FetchHttpClient", () => {
  it("arma la URL, envía JSON y devuelve status y datos (también en 4xx)", async () => {
    let url = "";
    let init: RequestInit | undefined;
    const cliente = new FetchHttpClient(
      "http://api.test",
      1000,
      async (u, i) => {
        url = u;
        init = i;
        return new Response(
          JSON.stringify({ errors: { Correo: ["repetido"] } }),
          { status: 409 },
        );
      },
    );

    const respuesta = await cliente.send({
      method: "POST",
      path: "/api/v1/auth/registro",
      body: { a: 1 },
    });

    expect(url).toBe("http://api.test/api/v1/auth/registro");
    expect(init?.body).toBe('{"a":1}');
    expect((init?.headers as Record<string, string>)["Content-Type"]).toBe(
      "application/json",
    );
    expect(respuesta.status).toBe(409);
    expect(respuesta.data).toEqual({ errors: { Correo: ["repetido"] } });
  });

  it("respuesta vacía o no JSON -> data undefined", async () => {
    const cliente = new FetchHttpClient(
      "http://api.test",
      1000,
      async () => new Response("", { status: 500 }),
    );
    expect(
      (await cliente.send({ method: "GET", path: "/x" })).data,
    ).toBeUndefined();
  });

  it("fallo de red -> NetworkError", async () => {
    const cliente = new FetchHttpClient("http://api.test", 1000, async () => {
      throw new TypeError("Network request failed");
    });
    await expect(
      cliente.send({ method: "GET", path: "/x" }),
    ).rejects.toBeInstanceOf(NetworkError);
  });

  it("tiempo agotado -> NetworkError", async () => {
    const cliente = new FetchHttpClient(
      "http://api.test",
      20,
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () =>
            reject(new Error("abortado")),
          );
        }),
    );
    await expect(
      cliente.send({ method: "GET", path: "/x" }),
    ).rejects.toBeInstanceOf(NetworkError);
  });

  it("envía FormData sin serializar ni fijar Content-Type (multipart)", async () => {
    let init: RequestInit | undefined;
    const cliente = new FetchHttpClient(
      "http://api.test",
      1000,
      async (_u, i) => {
        init = i;
        return new Response('{"url":"https://cdn.test/a.jpg"}', {
          status: 200,
        });
      },
    );
    const formulario = new FormData();

    const respuesta = await cliente.send({
      method: "POST",
      path: "/api/v1/publicaciones/fotos",
      body: formulario,
    });

    expect(init?.body).toBe(formulario);
    expect(
      (init?.headers as Record<string, string>)["Content-Type"],
    ).toBeUndefined();
    expect(respuesta.data).toEqual({ url: "https://cdn.test/a.jpg" });
  });
});
