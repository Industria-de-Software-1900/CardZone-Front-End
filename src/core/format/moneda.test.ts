import { formatearLempiras, parsearMonto } from "./moneda";

describe("formatearLempiras", () => {
  it("usa el formato L 0.00 con separador de miles", () => {
    expect(formatearLempiras(0)).toBe("L 0.00");
    expect(formatearLempiras(3500)).toBe("L 3,500.00");
    expect(formatearLempiras(1250.5)).toBe("L 1,250.50");
    expect(formatearLempiras(1234567.89)).toBe("L 1,234,567.89");
  });
});

describe("parsearMonto", () => {
  it("acepta números simples, con miles y con prefijo L", () => {
    expect(parsearMonto("3500")).toBe(3500);
    expect(parsearMonto("3,500.50")).toBe(3500.5);
    expect(parsearMonto("L 3500.00")).toBe(3500);
    expect(parsearMonto("L.3500")).toBe(3500);
    expect(parsearMonto(" 0 ")).toBe(0);
  });

  it("rechaza vacíos, letras, negativos y más de 2 decimales", () => {
    expect(parsearMonto("")).toBeNull();
    expect(parsearMonto("abc")).toBeNull();
    expect(parsearMonto("-5")).toBeNull();
    expect(parsearMonto("10.123")).toBeNull();
    expect(parsearMonto("1.2.3")).toBeNull();
  });

  it("rechaza más de 10 enteros", () => {
    expect(parsearMonto("12345678901")).toBeNull();
    expect(parsearMonto("1234567890")).toBe(1234567890);
  });
});
