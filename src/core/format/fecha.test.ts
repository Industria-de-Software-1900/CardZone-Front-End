import { formatearFecha } from "./fecha";

describe("formatearFecha", () => {
  it("usa el formato «11 dic 2026»", () => {
    expect(formatearFecha("2026-12-11T15:00:00Z")).toBe("11 dic 2026");
  });

  it("usa la hora de Honduras (UTC-6): de madrugada UTC todavía es el día anterior", () => {
    expect(formatearFecha("2026-12-12T03:30:00Z")).toBe("11 dic 2026");
  });

  it("devuelve vacío si no es una fecha", () => {
    expect(formatearFecha("no es fecha")).toBe("");
  });
});
