import {
  fechaISO,
  formatearFecha,
  nombrePrecio,
  parsearFecha,
  parsearMontoPrecio,
  type PrecioConfigurable,
  proximoCambio,
  validarCambioPrecio,
} from "./Precio";

const HOY = new Date(2026, 11, 12, 15, 30);

describe("Precio (HU-15.5)", () => {
  it("da nombre legible a las claves del backend", () => {
    expect(nombrePrecio("destacado.3d")).toBe("Destacado 3 días");
    expect(nombrePrecio("destacado.1d")).toBe("Destacado 1 día");
    expect(nombrePrecio("plan.premium.mensual")).toBe("Plan premium mensual");
    expect(nombrePrecio("plan_premium_1m")).toBe("Plan premium 1 mes");
  });

  it("lee montos con separador de miles y hasta 2 decimales", () => {
    expect(parsearMontoPrecio("1,250.50")).toBe(1250.5);
    expect(parsearMontoPrecio("L 45")).toBe(45);
    expect(parsearMontoPrecio("1.234")).toBeNull();
    expect(parsearMontoPrecio("abc")).toBeNull();
  });

  it("lee y formatea fechas locales", () => {
    expect(fechaISO(HOY)).toBe("2026-12-12");
    expect(formatearFecha(HOY)).toBe("12/12/2026");
    expect(parsearFecha("2026-02-30")).toBeNull();
    expect(parsearFecha("2026-12-20")?.getDate()).toBe(20);
  });

  it("hoy aplica al instante y una fecha futura queda programada", () => {
    expect(
      validarCambioPrecio("destacado.3d", "50", "2026-12-12", HOY),
    ).toEqual({
      cambio: { clave: "destacado.3d", monto: 50, vigenteDesde: null },
      errores: {},
    });
    const futuro = validarCambioPrecio("destacado.3d", "50", "2026-12-20", HOY);
    expect(futuro.cambio?.vigenteDesde?.getDate()).toBe(20);
  });

  it("rechaza monto cero, fecha pasada o mal escrita", () => {
    const r = validarCambioPrecio("x", "0", "2026-12-11", HOY);
    expect(r.cambio).toBeNull();
    expect(r.errores.monto).toBe("El monto debe ser mayor a 0");
    expect(r.errores.fecha).toBe("La fecha no puede ser anterior a hoy");
    expect(validarCambioPrecio("x", "", "12/12/2026", HOY).errores).toEqual({
      monto: "Ingresa el monto",
      fecha: "Usa el formato AAAA-MM-DD",
    });
  });

  it("encuentra el próximo cambio programado", () => {
    const registro = (dia: number, estado: "Programado" | "Vigente") => ({
      monto: dia,
      vigenteDesde: new Date(2026, 11, dia),
      creadoPor: null,
      estado,
    });
    const precio: PrecioConfigurable = {
      clave: "x",
      moneda: "HNL",
      vigente: registro(1, "Vigente"),
      historial: [registro(30, "Programado"), registro(20, "Programado")],
    };
    expect(proximoCambio(precio)?.monto).toBe(20);
    expect(proximoCambio({ ...precio, historial: [] })).toBeNull();
  });
});
