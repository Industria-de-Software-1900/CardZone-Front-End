import {
  aQueryBusqueda,
  FILTROS_VACIOS,
  filtrosDesdeParametros,
  hayFiltrosActivos,
  parametrosDesdeFiltros,
  quitarFiltro,
  rangoPrecioValido,
  type FiltrosBusqueda,
} from "./FiltrosBusqueda";

const completos: FiltrosBusqueda = {
  q: "zelda",
  categoria: "2",
  juego: null,
  plataforma: "7",
  condicion: "CIB",
  precioMin: 100,
  precioMax: 900.5,
  ciudad: "Tegucigalpa",
  soloVerificados: true,
  orden: "precio_asc",
};

describe("FiltrosBusqueda", () => {
  it("ida y vuelta por la URL conserva todos los filtros", () => {
    expect(filtrosDesdeParametros(parametrosDesdeFiltros(completos))).toEqual(
      completos,
    );
  });

  it("sin parámetros devuelve los filtros vacíos", () => {
    expect(filtrosDesdeParametros(undefined)).toEqual(FILTROS_VACIOS);
    expect(filtrosDesdeParametros({})).toEqual(FILTROS_VACIOS);
  });

  it("los valores por defecto no ensucian la URL (quedan undefined)", () => {
    const p = parametrosDesdeFiltros(FILTROS_VACIOS);
    expect(Object.values(p).every((v) => v === undefined)).toBe(true);
    expect("orden" in p).toBe(true); // presente para que setParams la borre
  });

  it("descarta valores inválidos de una URL manipulada", () => {
    expect(
      filtrosDesdeParametros({
        orden: "hackeado",
        precioMin: "abc",
        precioMax: "-5",
        soloVerificados: "si",
        categoria: "  ",
      }),
    ).toEqual(FILTROS_VACIOS);
  });

  it("arma el query del backend con paginación y codifica el texto", () => {
    const q = aQueryBusqueda(
      { ...FILTROS_VACIOS, q: "pokémon & co", categoria: "1" },
      3,
      20,
    );
    expect(q).toBe("q=pok%C3%A9mon%20%26%20co&categoria=1&pagina=3&tamano=20");
  });

  it("quitar la categoría también quita juego, plataforma y condición", () => {
    const sin = quitarFiltro(completos, "categoria");
    expect(sin).toMatchObject({
      categoria: null,
      juego: null,
      plataforma: null,
      condicion: null,
      ciudad: "Tegucigalpa",
    });
  });

  it("quitar otro filtro solo afecta a ese", () => {
    expect(quitarFiltro(completos, "ciudad")).toEqual({
      ...completos,
      ciudad: null,
    });
  });

  it("hayFiltrosActivos ignora texto y orden", () => {
    expect(
      hayFiltrosActivos({ ...FILTROS_VACIOS, q: "x", orden: "fecha" }),
    ).toBe(false);
    expect(
      hayFiltrosActivos({ ...FILTROS_VACIOS, soloVerificados: true }),
    ).toBe(true);
  });

  it("valida que el mínimo no supere al máximo", () => {
    expect(
      rangoPrecioValido({ ...FILTROS_VACIOS, precioMin: 10, precioMax: 5 }),
    ).toBe(false);
    expect(rangoPrecioValido({ ...FILTROS_VACIOS, precioMin: 10 })).toBe(true);
  });
});
