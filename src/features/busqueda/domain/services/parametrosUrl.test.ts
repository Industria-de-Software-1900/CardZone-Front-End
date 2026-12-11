import { SIN_FILTROS } from "../entities/FiltrosBusqueda";
import { claveDeEstado, estadoAParams, paramsAEstado } from "./parametrosUrl";

describe("parámetros de la URL", () => {
  it("una URL vacía equivale a no filtrar", () => {
    expect(paramsAEstado(undefined)).toEqual({
      texto: "",
      filtros: SIN_FILTROS,
    });
  });

  it("ida y vuelta: estado → URL → estado", () => {
    const estado = {
      texto: "charizard",
      filtros: {
        categoria: 1,
        juego: 3,
        plataforma: null,
        condicion: "NM",
        precioMin: 100,
        precioMax: 3500.5,
        ciudad: "San Pedro Sula",
        soloVerificados: true,
        orden: "precio_asc" as const,
      },
    };
    const params = estadoAParams(estado);
    expect(params).toMatchObject({
      q: "charizard",
      categoria: "1",
      juego: "3",
      precioMax: "3500.5",
      verificados: "1",
      orden: "precio_asc",
    });
    expect(paramsAEstado(params)).toEqual(estado);
  });

  it("omite lo que no está filtrado, incluido el orden por defecto", () => {
    const params = estadoAParams({ texto: "", filtros: SIN_FILTROS });
    expect(Object.values(params).every((v) => v === undefined)).toBe(true);
  });

  it("ignora valores inválidos en lugar de fallar", () => {
    const { filtros } = paramsAEstado({
      juego: "abc",
      precioMin: "x",
      orden: "inventado",
      verificados: "si",
      ciudad: "   ",
    });
    expect(filtros).toEqual(SIN_FILTROS);
  });

  it("la clave cambia solo cuando cambia la búsqueda", () => {
    const base = { texto: "a", filtros: SIN_FILTROS };
    expect(claveDeEstado(base)).toBe(claveDeEstado({ ...base }));
    expect(claveDeEstado(base)).not.toBe(
      claveDeEstado({ ...base, filtros: { ...SIN_FILTROS, juego: 1 } }),
    );
  });
});
