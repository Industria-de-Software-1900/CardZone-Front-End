import type { CatalogosBusqueda } from "../entities/CatalogosBusqueda";
import { SIN_FILTROS } from "../entities/FiltrosBusqueda";
import { describirFiltrosActivos, quitarFiltro } from "./describirFiltros";

const catalogos: CatalogosBusqueda = {
  categorias: [{ id: 1, nombre: "Cartas TCG", tipo: "Carta" }],
  juegos: [{ id: 3, nombre: "Pokémon" }],
  plataformas: [{ id: 9, nombre: "PlayStation 5" }],
  condiciones: [{ codigo: "NM", nombre: "Casi nueva" }],
  ciudades: ["Tegucigalpa"],
};

describe("describirFiltrosActivos", () => {
  it("sin filtros no hay chips (el orden no cuenta)", () => {
    expect(
      describirFiltrosActivos({ ...SIN_FILTROS, orden: "fecha" }, catalogos),
    ).toEqual([]);
  });

  it("describe cada filtro con el nombre del catálogo", () => {
    const chips = describirFiltrosActivos(
      {
        ...SIN_FILTROS,
        categoria: 1,
        juego: 3,
        plataforma: 9,
        condicion: "NM",
        precioMin: 100,
        precioMax: 3500,
        ciudad: "Tegucigalpa",
        soloVerificados: true,
      },
      catalogos,
    );
    expect(chips.map((c) => c.etiqueta)).toEqual([
      "Cartas TCG",
      "Pokémon",
      "PlayStation 5",
      "Condición: Casi nueva",
      "L 100.00 – L 3,500.00",
      "Tegucigalpa",
      "Solo verificados",
    ]);
  });

  it("describe un precio con un solo extremo", () => {
    expect(
      describirFiltrosActivos({ ...SIN_FILTROS, precioMin: 50 })[0]?.etiqueta,
    ).toBe("Desde L 50.00");
    expect(
      describirFiltrosActivos({ ...SIN_FILTROS, precioMax: 80 })[0]?.etiqueta,
    ).toBe("Hasta L 80.00");
  });

  it("usa un texto genérico si el catálogo aún no cargó", () => {
    expect(
      describirFiltrosActivos({ ...SIN_FILTROS, juego: 3 })[0]?.etiqueta,
    ).toBe("Juego");
  });
});

describe("quitarFiltro", () => {
  it("quita el rango de precio completo y conserva el resto", () => {
    const filtros = {
      ...SIN_FILTROS,
      precioMin: 1,
      precioMax: 2,
      ciudad: "Tegucigalpa",
    };
    expect(quitarFiltro(filtros, "precio")).toEqual({
      ...SIN_FILTROS,
      ciudad: "Tegucigalpa",
    });
  });

  it("quita solo verificados y un filtro simple", () => {
    expect(
      quitarFiltro({ ...SIN_FILTROS, soloVerificados: true }, "soloVerificados")
        .soloVerificados,
    ).toBe(false);
    expect(
      quitarFiltro({ ...SIN_FILTROS, juego: 3 }, "juego").juego,
    ).toBeNull();
  });
});
