import { SIN_FILTROS } from "../entities/FiltrosBusqueda";
import { validarFiltros } from "./reglasFiltros";

describe("validarFiltros", () => {
  it("sin filtros es válido", () => {
    expect(validarFiltros(SIN_FILTROS)).toEqual({});
  });

  it("acepta un rango de precio correcto, incluso con mínimo igual al máximo", () => {
    expect(
      validarFiltros({ ...SIN_FILTROS, precioMin: 100, precioMax: 100 }),
    ).toEqual({});
  });

  it("rechaza precios negativos", () => {
    const errores = validarFiltros({
      ...SIN_FILTROS,
      precioMin: -1,
      precioMax: -5,
    });
    expect(errores.precioMin).toMatch(/negativo/);
    expect(errores.precioMax).toMatch(/negativo/);
  });

  it("rechaza un máximo menor que el mínimo", () => {
    const errores = validarFiltros({
      ...SIN_FILTROS,
      precioMin: 500,
      precioMax: 100,
    });
    expect(errores.precioMax).toMatch(/menor que el mínimo/);
  });

  it("limita condición a 20 y ciudad a 80 caracteres", () => {
    const errores = validarFiltros({
      ...SIN_FILTROS,
      condicion: "x".repeat(21),
      ciudad: "y".repeat(81),
    });
    expect(errores.condicion).toMatch(/20/);
    expect(errores.ciudad).toMatch(/80/);
    expect(
      validarFiltros({
        ...SIN_FILTROS,
        condicion: "x".repeat(20),
        ciudad: "y".repeat(80),
      }),
    ).toEqual({});
  });
});
