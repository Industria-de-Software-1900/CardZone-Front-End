import {
  construirNuevaAlerta,
  crearFormularioAlertaVacio,
  esAlertaValida,
  validarAlerta,
} from "./reglasAlerta";

const con = (
  parcial: Partial<ReturnType<typeof crearFormularioAlertaVacio>>,
) => ({
  ...crearFormularioAlertaVacio(),
  ...parcial,
});

describe("reglas de alerta", () => {
  it("exige al menos un criterio", () => {
    expect(validarAlerta(crearFormularioAlertaVacio()).general).toBeDefined();
    expect(esAlertaValida(con({ texto: "pikachu" }))).toBe(true);
  });

  it("la condición requiere categoría", () => {
    expect(validarAlerta(con({ condicion: ["NM"] })).condicion).toBeDefined();
    expect(esAlertaValida(con({ categoria: "TCG", condicion: ["NM"] }))).toBe(
      true,
    );
  });

  it("limita texto (120) y ciudad (80)", () => {
    expect(validarAlerta(con({ texto: "a".repeat(121) })).texto).toBeDefined();
    expect(
      validarAlerta(con({ texto: "a".repeat(120) })).texto,
    ).toBeUndefined();
    expect(validarAlerta(con({ ciudad: "a".repeat(81) })).ciudad).toBeDefined();
  });

  it("el precio máximo debe ser un monto mayor a 0", () => {
    expect(
      validarAlerta(con({ precioMaximo: "0" })).precioMaximo,
    ).toBeDefined();
    expect(
      validarAlerta(con({ precioMaximo: "abc" })).precioMaximo,
    ).toBeDefined();
    expect(
      validarAlerta(con({ precioMaximo: "1,500.50" })).precioMaximo,
    ).toBeUndefined();
  });

  it("construye la alerta con nulos en lo vacío y el precio como número", () => {
    expect(
      construirNuevaAlerta(
        con({ texto: "  zelda ", precioMaximo: "1,500.50" }),
      ),
    ).toEqual({
      texto: "zelda",
      categoria: null,
      condicion: [],
      ciudad: null,
      precioMaximo: 1500.5,
    });
  });
});
