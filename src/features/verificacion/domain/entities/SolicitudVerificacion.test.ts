import {
  puedeSolicitarVerificacion,
  validarReporte,
} from "./SolicitudVerificacion";

describe("validarReporte", () => {
  const base = {
    autentico: true,
    condicionVerificada: "NM",
    observaciones: "",
  };

  it("auténtico exige una condición válida para el tipo", () => {
    expect(validarReporte(base, "carta")).toEqual({});
    expect(
      validarReporte({ ...base, condicionVerificada: null }, "carta")
        .condicionVerificada,
    ).toBeDefined();
    expect(
      validarReporte({ ...base, condicionVerificada: "NM" }, "videojuego")
        .condicionVerificada,
    ).toBeDefined();
  });

  it("no auténtico exige explicar el motivo", () => {
    const rechazo = {
      autentico: false,
      condicionVerificada: null,
      observaciones: "falsa",
    };
    expect(validarReporte(rechazo, "carta").observaciones).toMatch(/mínimo/);
    expect(
      validarReporte(
        {
          ...rechazo,
          observaciones: "El holograma no coincide con el original.",
        },
        "carta",
      ),
    ).toEqual({});
  });

  it("limita las observaciones a 500 caracteres", () => {
    expect(
      validarReporte({ ...base, observaciones: "x".repeat(501) }, "carta")
        .observaciones,
    ).toMatch(/500/);
  });
});

describe("puedeSolicitarVerificacion", () => {
  it("solo con el anuncio activo y sin solicitud o tras un rechazo", () => {
    expect(puedeSolicitarVerificacion("Activa", null)).toBe(true);
    expect(
      puedeSolicitarVerificacion("Activa", {
        estado: "Rechazada",
        motivo: null,
      }),
    ).toBe(true);
    expect(
      puedeSolicitarVerificacion("Activa", {
        estado: "Pendiente",
        motivo: null,
      }),
    ).toBe(false);
    expect(
      puedeSolicitarVerificacion("Activa", {
        estado: "Verificada",
        motivo: null,
      }),
    ).toBe(false);
    expect(puedeSolicitarVerificacion("Pausada", null)).toBe(false);
  });
});
