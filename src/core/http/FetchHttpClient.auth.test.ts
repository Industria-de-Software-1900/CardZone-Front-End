import {
  FetchHttpClient,
  type GestorSesionHttp,
  type TokensSesion,
} from "./FetchHttpClient";

function crearRespuesta(
  status: number,
  body?: unknown,
  headers: Record<string, string> = {},
): Response {
  const mapa = new Map(
    Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v]),
  );
  return {
    status,
    headers: {
      forEach: (cb: (valor: string, clave: string) => void) => {
        mapa.forEach((v, k) => cb(v, k));
      },
    },
    text: () => Promise.resolve(body !== undefined ? JSON.stringify(body) : ""),
  } as unknown as Response;
}

function crearGestorFalso(inicial: TokensSesion | null): GestorSesionHttp & {
  actual: TokensSesion | null;
} {
  return {
    actual: inicial,
    async obtenerTokens() {
      return this.actual;
    },
    async guardarTokens(tokens) {
      this.actual = tokens;
    },
    async limpiarSesion() {
      this.actual = null;
    },
  };
}

describe("FetchHttpClient (manejo de token y renovación 401)", () => {
  it("agrega Authorization Bearer a cada request protegida y no renueva si responde 200", async () => {
    const gestor = crearGestorFalso({
      token: "token-valido",
      refreshToken: "refresh-1",
    });
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce(crearRespuesta(200, { items: [] }));

    const client = new FetchHttpClient(
      "https://api.cardzone.hn",
      5000,
      fetchMock,
      gestor,
    );

    const res = await client.send({ method: "GET", path: "/api/v1/cartas" });

    expect(res.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect((init.headers as Record<string, string>).Authorization).toBe(
      "Bearer token-valido",
    );
  });

  it("no intenta renovar token ante errores distintos de 401 (ej. 403 o 500)", async () => {
    const gestor = crearGestorFalso({
      token: "token-valido",
      refreshToken: "refresh-1",
    });
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce(crearRespuesta(403, { detail: "Prohibido" }));

    const client = new FetchHttpClient(
      "https://api.cardzone.hn",
      5000,
      fetchMock,
      gestor,
    );

    const res = await client.send({ method: "GET", path: "/api/v1/perfil" });

    expect(res.status).toBe(403);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("renueva el token solo al recibir 401 y reintenta la petición original", async () => {
    const gestor = crearGestorFalso({
      token: "token-expirado",
      refreshToken: "refresh-vigente",
    });
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce(crearRespuesta(401))
      .mockResolvedValueOnce(
        crearRespuesta(200, {
          token: "token-renovado",
          refreshToken: "refresh-nuevo",
        }),
      )
      .mockResolvedValueOnce(crearRespuesta(200, { ok: true }));

    const client = new FetchHttpClient(
      "https://api.cardzone.hn",
      5000,
      fetchMock,
      gestor,
    );

    const res = await client.send({ method: "GET", path: "/api/v1/perfil" });

    expect(res.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[1][0]).toBe(
      "https://api.cardzone.hn/api/v1/auth/refresh",
    );
    const [, retryInit] = fetchMock.mock.calls[2] as [string, RequestInit];
    expect((retryInit.headers as Record<string, string>).Authorization).toBe(
      "Bearer token-renovado",
    );
    expect(gestor.actual?.token).toBe("token-renovado");
  });
});
