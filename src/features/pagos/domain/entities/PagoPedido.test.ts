import { validarComprobante } from "../validation/reglasComprobante";
import {
  esPdf,
  horasRestantes,
  puedeDecidir,
  puedeSubirComprobante,
  type PagoPedido,
} from "./PagoPedido";

const pago = (cambios: Partial<PagoPedido> = {}): PagoPedido => ({
  pedidoId: "p1",
  rol: "comprador",
  total: 100,
  estado: "PendienteComprobante",
  comprobante: null,
  venceEn: null,
  motivoRechazo: null,
  ...cambios,
});
const comprobante = {
  url: "https://x/c.jpg",
  mimeType: "image/jpeg",
  nombre: "c.jpg",
  subidoEn: null,
};

describe("PagoPedido", () => {
  it("el comprador sube con el pago pendiente o tras un rechazo", () => {
    expect(puedeSubirComprobante(pago())).toBe(true);
    expect(puedeSubirComprobante(pago({ estado: "Rechazado" }))).toBe(true);
    expect(puedeSubirComprobante(pago({ estado: "ComprobanteEnviado" }))).toBe(
      false,
    );
    expect(puedeSubirComprobante(pago({ rol: "vendedor" }))).toBe(false);
  });

  it("el vendedor decide solo sobre un comprobante enviado", () => {
    const enviado = pago({ rol: "vendedor", estado: "ComprobanteEnviado" });
    expect(puedeDecidir({ ...enviado, comprobante })).toBe(true);
    expect(puedeDecidir(enviado)).toBe(false);
    expect(puedeDecidir({ ...enviado, rol: "comprador", comprobante })).toBe(
      false,
    );
    expect(
      puedeDecidir({ ...enviado, estado: "Confirmado", comprobante }),
    ).toBe(false);
  });

  it("calcula las horas restantes del plazo", () => {
    const ahora = Date.parse("2026-12-12T10:00:00Z");
    expect(horasRestantes("2026-12-14T10:00:00Z", ahora)).toBe(48);
    expect(horasRestantes("2026-12-12T10:30:00Z", ahora)).toBe(1);
    expect(horasRestantes("2026-12-11T10:00:00Z", ahora)).toBe(0);
    expect(horasRestantes(null, ahora)).toBeNull();
    expect(horasRestantes("x", ahora)).toBeNull();
  });

  it("reconoce PDF", () => {
    expect(esPdf("application/PDF")).toBe(true);
    expect(esPdf("image/png")).toBe(false);
  });
});

describe("validarComprobante", () => {
  const archivo = { uri: "f", nombre: "f", tamanoBytes: 1000 };
  it("acepta imágenes y PDF", () => {
    expect(
      validarComprobante({ ...archivo, mimeType: "image/jpeg" }),
    ).toBeNull();
    expect(
      validarComprobante({ ...archivo, mimeType: "application/pdf" }),
    ).toBeNull();
  });
  it("rechaza otros formatos (HEIC incluido) y archivos de más de 5 MB", () => {
    expect(validarComprobante({ ...archivo, mimeType: "text/plain" })).toMatch(
      /Formato/,
    );
    expect(validarComprobante({ ...archivo, mimeType: "image/heic" })).toMatch(
      /Formato/,
    );
    expect(
      validarComprobante({
        ...archivo,
        mimeType: "image/png",
        tamanoBytes: 5 * 1024 * 1024 + 1,
      }),
    ).toMatch(/5 MB/);
    expect(
      validarComprobante({
        ...archivo,
        mimeType: "image/png",
        tamanoBytes: null,
      }),
    ).toBeNull();
  });
});
