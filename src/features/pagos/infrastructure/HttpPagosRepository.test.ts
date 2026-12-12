import {
  NetworkError,
  type HttpClient,
  type HttpRequest,
  type HttpResponse,
} from "../../../core/http/HttpClient";
import { HttpPagosRepository, nombreConExtension } from "./HttpPagosRepository";
import { aPagoPedido } from "./mappers/pagoMapper";

class HttpFalso implements HttpClient {
  peticiones: HttpRequest[] = [];
  constructor(private readonly responder: () => Promise<HttpResponse>) {}
  async send<T>(request: HttpRequest): Promise<HttpResponse<T>> {
    this.peticiones.push(request);
    return (await this.responder()) as HttpResponse<T>;
  }
}

const crear = (responder: () => Promise<HttpResponse>) => {
  const http = new HttpFalso(responder);
  return { http, repo: new HttpPagosRepository(http) };
};

const dto = {
  pedidoId: "p 1",
  rol: "Vendedor",
  total: 1250,
  estado: "ComprobanteEnviado",
  comprobante: {
    url: "https://cdn/c.pdf",
    tipoContenido: "application/pdf",
    nombre: "c.pdf",
    subidoEn: "2026-12-12T10:00:00Z",
  },
  venceEn: "2026-12-14T10:00:00Z",
  motivoRechazo: null,
};

describe("aPagoPedido", () => {
  it("mapea el contrato supuesto", () => {
    expect(aPagoPedido(dto)).toEqual({
      pedidoId: "p 1",
      rol: "vendedor",
      total: 1250,
      estado: "ComprobanteEnviado",
      comprobante: {
        url: "https://cdn/c.pdf",
        mimeType: "application/pdf",
        nombre: "c.pdf",
        subidoEn: "2026-12-12T10:00:00Z",
      },
      venceEn: "2026-12-14T10:00:00Z",
      motivoRechazo: null,
    });
  });

  it("deduce el tipo por la extensión y tolera la falta de comprobante", () => {
    expect(
      aPagoPedido({ ...dto, comprobante: { url: "https://x/a.PDF?t=1" } })
        ?.comprobante?.mimeType,
    ).toBe("application/pdf");
    expect(aPagoPedido({ ...dto, comprobante: null })?.comprobante).toBeNull();
  });

  it("descarta respuestas sin rol, estado o total válidos", () => {
    expect(aPagoPedido({ ...dto, rol: "otro" })).toBeNull();
    expect(aPagoPedido({ ...dto, estado: "Pagado" })).toBeNull();
    expect(aPagoPedido({ ...dto, estado: "Reembolsado" })?.estado).toBe(
      "Reembolsado",
    );
    expect(aPagoPedido({ ...dto, total: "x" })).toBeNull();
    expect(aPagoPedido(null)).toBeNull();
  });
});

describe("HttpPagosRepository", () => {
  it("consulta el pago del pedido", async () => {
    const { http, repo } = crear(async () => ({ status: 200, data: dto }));
    const r = await repo.obtener("p 1");
    expect(r.ok).toBe(true);
    expect(http.peticiones[0]).toEqual({
      method: "GET",
      path: "/api/v1/pedidos/p%201/pago",
    });
  });

  it("sube el comprobante como multipart en el campo archivo", async () => {
    const { http, repo } = crear(async () => ({ status: 201, data: dto }));
    const archivoWeb = new Blob(["x"], { type: "application/pdf" });
    await repo.subirComprobante("p1", {
      uri: "blob:1",
      nombre: "c.pdf",
      mimeType: "application/pdf",
      tamanoBytes: 1,
      archivoWeb,
    });
    const req = http.peticiones[0]!;
    expect(req.method).toBe("POST");
    expect(req.path).toBe("/api/v1/pedidos/p1/comprobante");
    expect(req.body).toBeInstanceOf(FormData);
    expect((req.body as FormData).get("archivo")).toBeTruthy();
  });

  it("asegura que el nombre tenga la extensión que exige el backend", () => {
    expect(nombreConExtension("IMG_1234", "image/jpeg")).toBe("IMG_1234.jpg");
    expect(nombreConExtension("foto.JPEG", "image/jpeg")).toBe("foto.JPEG");
    expect(nombreConExtension("doc", "application/pdf")).toBe("doc.pdf");
    expect(nombreConExtension("c.pdf", "application/pdf")).toBe("c.pdf");
    expect(nombreConExtension("", "image/png")).toBe("comprobante.png");
  });

  it("confirma y rechaza con motivo", async () => {
    const { http, repo } = crear(async () => ({ status: 200, data: dto }));
    await repo.confirmar("p1");
    await repo.rechazar("p1", "Monto incorrecto");
    expect(http.peticiones.map((p) => [p.method, p.path, p.body])).toEqual([
      ["POST", "/api/v1/pedidos/p1/pago/confirmar", undefined],
      [
        "POST",
        "/api/v1/pedidos/p1/pago/rechazar",
        { motivo: "Monto incorrecto" },
      ],
    ]);
  });

  it.each([
    [401, { tipo: "sesion" }],
    [403, { tipo: "sin-permiso" }],
    [404, { tipo: "no-encontrado" }],
    [500, { tipo: "servidor" }],
    [413, { tipo: "rechazado", mensaje: "El archivo es demasiado grande." }],
  ])("traduce HTTP %i", async (status, error) => {
    const { repo } = crear(async () => ({ status, data: null }));
    expect(await repo.obtener("p1")).toEqual({ ok: false, error });
  });

  it("usa el mensaje del backend en 400 y 409", async () => {
    const { repo } = crear(async () => ({
      status: 400,
      data: { errors: { Archivo: ["Formato no permitido"] } },
    }));
    expect(await repo.confirmar("p1")).toEqual({
      ok: false,
      error: { tipo: "rechazado", mensaje: "Formato no permitido" },
    });
    const conflicto = crear(async () => ({ status: 409, data: {} }));
    const r = await conflicto.repo.confirmar("p1");
    expect(!r.ok && r.error.tipo).toBe("rechazado");
  });

  it("distingue errores de red", async () => {
    const { repo } = crear(async () => {
      throw new NetworkError();
    });
    expect(await repo.obtener("p1")).toEqual({
      ok: false,
      error: { tipo: "red" },
    });
  });
});
