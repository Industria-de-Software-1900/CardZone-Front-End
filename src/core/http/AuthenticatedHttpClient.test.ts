import { AuthenticatedHttpClient } from "./AuthenticatedHttpClient";
import type { HttpClient, HttpRequest, HttpResponse } from "./HttpClient";
import type { TokenStorage } from "../storage/TokenStorage";

class MockHttpClient implements HttpClient {
  llamadas: HttpRequest[] = [];
  respuestas: HttpResponse[] = [];

  async send<T = unknown>(request: HttpRequest): Promise<HttpResponse<T>> {
    this.llamadas.push(request);
    const siguiente = this.respuestas.shift();
    if (siguiente) return siguiente as HttpResponse<T>;
    return { status: 200, data: {} as T };
  }
}

class MockTokenStorage implements TokenStorage {
  accessToken: string | null = "token_inicial";
  refreshToken: string | null = "refresh_inicial";
  eliminado = false;

  async obtenerAccessToken() {
    return this.accessToken;
  }
  async obtenerRefreshToken() {
    return this.refreshToken;
  }
  async obtenerTokens() {
    return { accessToken: this.accessToken, refreshToken: this.refreshToken };
  }
  async guardarTokens(at: string, rt: string) {
    this.accessToken = at;
    this.refreshToken = rt;
  }
  async eliminarTokens() {
    this.accessToken = null;
    this.refreshToken = null;
    this.eliminado = true;
  }
}

describe("AuthenticatedHttpClient", () => {
  let innerClient: MockHttpClient;
  let tokenStorage: MockTokenStorage;
  let onSessionExpired: jest.Mock;
  let onTokenRefreshed: jest.Mock;
  let client: AuthenticatedHttpClient;

  beforeEach(() => {
    innerClient = new MockHttpClient();
    tokenStorage = new MockTokenStorage();
    onSessionExpired = jest.fn();
    onTokenRefreshed = jest.fn();
    client = new AuthenticatedHttpClient({
      innerClient,
      tokenStorage,
      onSessionExpired,
      onTokenRefreshed,
    });
  });

  it("agrega Authorization: Bearer y Content-Type: application/json en POST", async () => {
    innerClient.respuestas.push({ status: 200, data: { ok: true } });

    await client.send({
      method: "POST",
      path: "/api/v1/articulos",
      body: { nombre: "Charizard" },
    });

    expect(innerClient.llamadas).toHaveLength(1);
    const req = innerClient.llamadas[0];
    expect(req.headers?.Authorization).toBe("Bearer token_inicial");
    expect(req.headers?.["Content-Type"]).toBe("application/json");
  });

  it("protege concurrencia con semáforo: 3 peticiones 401 solo hacen 1 llamada a /refresh", async () => {
    // 3 peticiones fallan con 401
    innerClient.respuestas.push(
      { status: 401, data: undefined }, // petición 1
      { status: 401, data: undefined }, // petición 2
      { status: 401, data: undefined }, // petición 3
      // Llamada a refresh:
      {
        status: 200,
        data: {
          accessToken: "nuevo_at_renovado",
          refreshToken: "nuevo_rt_renovado",
        },
      },
      // Reintentos de las 3 peticiones con éxito:
      { status: 200, data: { req: 1 } },
      { status: 200, data: { req: 2 } },
      { status: 200, data: { req: 3 } },
    );

    const [res1, res2, res3] = await Promise.all([
      client.send({ method: "GET", path: "/api/v1/req1" }),
      client.send({ method: "GET", path: "/api/v1/req2" }),
      client.send({ method: "GET", path: "/api/v1/req3" }),
    ]);

    expect(res1.status).toBe(200);
    expect(res2.status).toBe(200);
    expect(res3.status).toBe(200);

    // Filtrar llamadas a /refresh
    const llamadasRefresh = innerClient.llamadas.filter((r) =>
      r.path.includes("/api/v1/auth/refresh"),
    );
    // ¡CRÍTICO: exactamente 1 llamada a refresh para no violar rotación estricta!
    expect(llamadasRefresh).toHaveLength(1);
    expect(tokenStorage.accessToken).toBe("nuevo_at_renovado");
    expect(onTokenRefreshed).toHaveBeenCalledWith("nuevo_at_renovado");
  });

  it("si /refresh responde 401, limpia tokens y notifica expiración", async () => {
    innerClient.respuestas.push(
      { status: 401, data: undefined }, // petición original
      { status: 401, data: undefined }, // refresh fallido
    );

    const respuesta = await client.send({
      method: "GET",
      path: "/api/v1/perfil",
    });

    expect(respuesta.status).toBe(401);
    expect(tokenStorage.eliminado).toBe(true);
    expect(onSessionExpired).toHaveBeenCalledTimes(1);
  });

  it("no fuerza application/json cuando el cuerpo es FormData", async () => {
    innerClient.respuestas.push({ status: 200, data: {} });

    await client.send({
      method: "POST",
      path: "/api/v1/publicaciones/fotos",
      body: new FormData(),
    });

    expect(innerClient.llamadas[0]?.headers?.["Content-Type"]).toBeUndefined();
    expect(innerClient.llamadas[0]?.headers?.Authorization).toBe(
      "Bearer token_inicial",
    );
  });
});
