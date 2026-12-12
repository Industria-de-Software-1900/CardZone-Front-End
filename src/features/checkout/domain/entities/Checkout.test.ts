import {
  costoEntrega,
  opcionesDelVendedor,
  seleccionInicial,
  totalCheckout,
  validarCheckout,
  vaAlPago,
} from "./Checkout";

const TODAS = opcionesDelVendedor(
  ["Efectivo", "Transferencia", "ContraEntrega"],
  ["Encomienda", "EnPersona"],
);

describe("Checkout", () => {
  it("limita las opciones a las que acepta el vendedor", () => {
    expect(opcionesDelVendedor(["Efectivo", "Bitcoin"], ["EnPersona"])).toEqual(
      {
        metodosPago: ["Efectivo"],
        tiposEntrega: ["EnPersona"],
      },
    );
    expect(TODAS.metodosPago).toEqual([
      "Transferencia",
      "Efectivo",
      "ContraEntrega",
    ]);
  });

  it("preselecciona cuando hay una sola opción", () => {
    expect(
      seleccionInicial(opcionesDelVendedor(["Efectivo"], ["EnPersona"])),
    ).toEqual({
      metodoPago: "Efectivo",
      tipoEntrega: "EnPersona",
      puntoEncuentro: "",
    });
    expect(seleccionInicial(TODAS).metodoPago).toBeNull();
  });

  it("exige pago, entrega y punto de encuentro en persona", () => {
    expect(
      validarCheckout(
        { metodoPago: null, tipoEntrega: null, puntoEncuentro: "" },
        TODAS,
      ),
    ).toEqual({
      metodoPago: expect.any(String),
      tipoEntrega: expect.any(String),
    });
    expect(
      validarCheckout(
        {
          metodoPago: "Transferencia",
          tipoEntrega: "EnPersona",
          puntoEncuentro: " ",
        },
        TODAS,
      ).puntoEncuentro,
    ).toBe("Indica el punto de encuentro.");
    expect(
      validarCheckout(
        {
          metodoPago: "Transferencia",
          tipoEntrega: "EnPersona",
          puntoEncuentro: "City Mall, Tegucigalpa",
        },
        TODAS,
      ),
    ).toEqual({});
  });

  it("rechaza combinaciones imposibles y opciones que el vendedor no acepta", () => {
    expect(
      validarCheckout(
        {
          metodoPago: "Efectivo",
          tipoEntrega: "Encomienda",
          puntoEncuentro: "",
        },
        TODAS,
      ).tipoEntrega,
    ).toMatch(/en persona/);
    expect(
      validarCheckout(
        {
          metodoPago: "ContraEntrega",
          tipoEntrega: "EnPersona",
          puntoEncuentro: "Mall",
        },
        TODAS,
      ).tipoEntrega,
    ).toMatch(/encomienda/);
    expect(
      validarCheckout(
        {
          metodoPago: "Transferencia",
          tipoEntrega: "Encomienda",
          puntoEncuentro: "",
        },
        opcionesDelVendedor(["Efectivo"], ["Encomienda"]),
      ).metodoPago,
    ).toBeDefined();
  });

  it("cobra el envío solo con encomienda", () => {
    expect(costoEntrega("Encomienda", 150)).toBe(150);
    expect(costoEntrega("EnPersona", 150)).toBe(0);
    expect(totalCheckout(1000, 150)).toBe(1150);
    expect(totalCheckout(null, 0)).toBe(0);
  });

  it("solo la transferencia va al pago", () => {
    expect(vaAlPago({ id: "x", metodoPago: "Transferencia" })).toBe(true);
    expect(vaAlPago({ id: "x", metodoPago: "Efectivo" })).toBe(false);
  });
});
