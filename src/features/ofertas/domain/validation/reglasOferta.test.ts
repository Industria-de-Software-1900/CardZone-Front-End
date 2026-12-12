import { oferta, COMPRADOR, VENDEDOR } from "../../testing/dobles";
import {
  contextoContraoferta,
  montoMinimo,
  ultimoMontoDe,
  validarMontoOferta,
} from "./reglasOferta";

const PRECIO = { precioPublicado: 1200 };

describe("validarMontoOferta", () => {
  it("acepta un monto válido con formato de lempiras", () => {
    expect(validarMontoOferta("L 900.50", PRECIO)).toEqual({
      ok: true,
      monto: 900.5,
    });
    expect(validarMontoOferta("1,000", PRECIO)).toEqual({
      ok: true,
      monto: 1000,
    });
  });

  it.each([
    ["", "Ingrese el monto"],
    ["abc", "monto válido"],
    ["-50", "monto válido"],
    ["900.123", "monto válido"],
    ["0", "mayor a cero"],
  ])("rechaza «%s»", (texto, mensaje) => {
    const r = validarMontoOferta(texto, PRECIO);
    expect(r.ok).toBe(false);
    expect(!r.ok && r.mensaje).toContain(mensaje);
  });

  it("exige un monto menor al precio publicado", () => {
    const r = validarMontoOferta("1200", PRECIO);
    expect(!r.ok && r.mensaje).toBe(
      "La oferta debe ser menor al precio publicado (L 1,200.00).",
    );
    expect(validarMontoOferta("1199.99", PRECIO).ok).toBe(true);
  });

  it("no permite bajar del 50 % del precio", () => {
    expect(montoMinimo(1200)).toBe(600);
    expect(validarMontoOferta("600", PRECIO).ok).toBe(true);
    const r = validarMontoOferta("599.99", PRECIO);
    expect(!r.ok && r.mensaje).toBe("La oferta mínima es L 600.00.");
  });

  it("redondea el mínimo al centavo hacia arriba", () => {
    expect(montoMinimo(999.99)).toBe(500);
  });

  it("una contraoferta queda estrictamente dentro del rango", () => {
    const ctx = { precioPublicado: 1200, piso: 900, techo: 1100 };
    expect(validarMontoOferta("1000", ctx).ok).toBe(true);
    const igualPiso = validarMontoOferta("900", ctx);
    expect(!igualPiso.ok && igualPiso.mensaje).toBe(
      "La contraoferta debe ser mayor a L 900.00.",
    );
    const igualTecho = validarMontoOferta("1100", ctx);
    expect(!igualTecho.ok && igualTecho.mensaje).toBe(
      "La contraoferta debe ser menor a L 1,100.00.",
    );
  });
});

describe("contexto de la contraoferta", () => {
  it("el vendedor arranca pidiendo el precio publicado", () => {
    const o = oferta();
    expect(ultimoMontoDe(o, "vendedor")).toBe(1200);
    expect(contextoContraoferta(o)).toEqual({
      precioPublicado: 1200,
      piso: 900,
      techo: 1200,
    });
  });

  it("usa el último monto de cada parte tras varias rondas", () => {
    const o = oferta({
      estado: "Contraofertada",
      montoActual: 1100,
      rondas: [
        { autorId: COMPRADOR, monto: 900, creadaEn: "2026-12-12T10:00:00Z" },
        { autorId: VENDEDOR, monto: 1100, creadaEn: "2026-12-12T11:00:00Z" },
      ],
    });
    expect(contextoContraoferta(o)).toMatchObject({ piso: 900, techo: 1100 });
  });
});
