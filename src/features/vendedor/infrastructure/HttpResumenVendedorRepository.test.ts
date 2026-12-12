import {
  NetworkError,
  type HttpClient,
  type HttpRequest,
  type HttpResponse,
} from "../../../core/http/HttpClient";
import {
  HttpResumenVendedorRepository,
  RUTA_RESUMEN,
} from "./HttpResumenVendedorRepository";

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

const RESPUESTA = {
  ventasMes: { mes: "2026-12", cantidad: 4, monto: 12500.5, moneda: "HNL" },
  porCobrar: { cantidad: 2, monto: 3000, moneda: "HNL" },
  acciones: [
    { tipo: "ComprobantesPorConfirmar", cantidad: 1 },
    { tipo: "PedidosPorEnviar", cantidad: 0 },
    { tipo: "OfertasSinResponder", cantidad: 5 },
    { tipo: "TipoNuevoDelFuturo", cantidad: 9 },
  ],
};

describe("HttpResumenVendedorRepository", () => {
  let http: HttpFalso;
  let repo: HttpResumenVendedorRepository;
  beforeEach(() => {
    http = new HttpFalso();
    repo = new HttpResumenVendedorRepository(http);
  });

  it("hace GET /api/v1/vendedor/resumen y mapea montos y acciones", async () => {
    http.respuesta = { status: 200, data: RESPUESTA };

    const res = await repo.obtener();

    expect(http.ultima).toMatchObject({ method: "GET", path: RUTA_RESUMEN });
    expect(res.ok && res.value).toEqual({
      ventasMes: { mes: "2026-12", cantidad: 4, monto: 12500.5 },
      porCobrar: { cantidad: 2, monto: 3000 },
      acciones: [
        { tipo: "ComprobantesPorConfirmar", cantidad: 1 },
        { tipo: "PedidosPorEnviar", cantidad: 0 },
        { tipo: "OfertasSinResponder", cantidad: 5 },
      ],
    });
  });

  it("una respuesta sin la forma esperada es un error de servidor", async () => {
    http.respuesta = { status: 200, data: { ventasMes: null } };
    const res = await repo.obtener();
    expect(!res.ok && res.error.tipo).toBe("servidor");
  });

  it("401 y 403 son «noAutorizado»; otros códigos, «servidor»", async () => {
    http.respuesta = { status: 401, data: undefined };
    expect((await repo.obtener()).ok).toBe(false);
    const sinSesion = await repo.obtener();
    expect(!sinSesion.ok && sinSesion.error.tipo).toBe("noAutorizado");

    http.respuesta = { status: 403, data: undefined };
    const prohibido = await repo.obtener();
    expect(!prohibido.ok && prohibido.error.tipo).toBe("noAutorizado");

    http.respuesta = { status: 500, data: undefined };
    const error = await repo.obtener();
    expect(!error.ok && error.error.tipo).toBe("servidor");
  });

  it("sin conexión devuelve «red»", async () => {
    http.lanzarRed = true;
    const res = await repo.obtener();
    expect(!res.ok && res.error.tipo).toBe("red");
  });
});
