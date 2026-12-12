import React, { useState } from "react";
import { act, create, ReactTestRenderer } from "react-test-renderer";
import {
  FILTROS_VACIOS,
  quitarFiltro,
  type FiltrosBusqueda,
} from "../../domain/entities/FiltrosBusqueda";
import { ESPERA_BUSQUEDA_MS, useTextoBusqueda } from "./useTextoBusqueda";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

/** Simula la pantalla: los filtros viven en "la ruta" y `aplicar` hace setParams. */
function montar(iniciales: FiltrosBusqueda = FILTROS_VACIOS) {
  const aplicados: FiltrosBusqueda[] = [];
  let texto!: string;
  let setTexto!: (t: string) => void;
  let filtros!: FiltrosBusqueda;
  let setRuta!: (f: FiltrosBusqueda) => void;
  let renderer!: ReactTestRenderer;

  const Prueba = () => {
    const [ruta, setRutaEstado] = useState(iniciales);
    filtros = ruta;
    setRuta = setRutaEstado;
    [texto, setTexto] = useTextoBusqueda(ruta, (f) => {
      aplicados.push(f);
      setRutaEstado(f);
    });
    return null;
  };

  act(() => {
    renderer = create(React.createElement(Prueba));
  });

  return {
    aplicados,
    texto: () => texto,
    filtros: () => filtros,
    escribir: (t: string) => act(() => setTexto(t)),
    /** Cambio que no viene del campo (URL, chip, botón atrás). */
    cambiarRuta: (f: FiltrosBusqueda) => act(() => setRuta(f)),
    esperar: (ms: number) =>
      act(() => {
        jest.advanceTimersByTime(ms);
      }),
    desmontar: () => act(() => renderer.unmount()),
  };
}

describe("useTextoBusqueda", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it("inicia con el texto de la URL", () => {
    const h = montar({ ...FILTROS_VACIOS, q: "zelda" });
    expect(h.texto()).toBe("zelda");
    h.esperar(ESPERA_BUSQUEDA_MS);
    expect(h.aplicados).toHaveLength(0);
    h.desmontar();
  });

  it("espera 300 ms sin teclear antes de buscar", () => {
    const h = montar();
    h.escribir("cha");
    h.esperar(ESPERA_BUSQUEDA_MS - 1);
    expect(h.aplicados).toHaveLength(0);

    h.esperar(1);
    expect(h.aplicados).toEqual([{ ...FILTROS_VACIOS, q: "cha" }]);
    h.desmontar();
  });

  it("no busca en cada tecla, solo con el texto final", () => {
    const h = montar();
    for (const t of ["c", "ch", "cha", "char"]) {
      h.escribir(t);
      h.esperar(100);
    }
    expect(h.aplicados).toHaveLength(0);
    h.esperar(ESPERA_BUSQUEDA_MS);
    expect(h.aplicados.map((f) => f.q)).toEqual(["char"]);
    h.desmontar();
  });

  it("recorta espacios y no repite la búsqueda si el texto no cambió", () => {
    const h = montar({ ...FILTROS_VACIOS, q: "mario" });
    h.escribir("  mario ");
    h.esperar(ESPERA_BUSQUEDA_MS);
    expect(h.aplicados).toHaveLength(0);
    h.desmontar();
  });

  it("conserva los demás filtros al aplicar el texto", () => {
    const h = montar({ ...FILTROS_VACIOS, categoria: "2", orden: "fecha" });
    h.escribir("ps5");
    h.esperar(ESPERA_BUSQUEDA_MS);
    expect(h.filtros()).toEqual({
      ...FILTROS_VACIOS,
      q: "ps5",
      categoria: "2",
      orden: "fecha",
    });
    h.desmontar();
  });

  it("quitar un filtro no vuelve a meter un texto viejo", () => {
    const h = montar();
    h.escribir("zelda");
    h.esperar(ESPERA_BUSQUEDA_MS);
    h.cambiarRuta({ ...h.filtros(), ciudad: "Tegucigalpa" });
    h.cambiarRuta(quitarFiltro(h.filtros(), "ciudad"));
    h.esperar(ESPERA_BUSQUEDA_MS);

    expect(h.aplicados).toHaveLength(1);
    expect(h.filtros().q).toBe("zelda");
    h.desmontar();
  });

  it("si la URL cambia el texto (atrás o enlace), actualiza el campo sin reaplicar", () => {
    const h = montar();
    h.escribir("zelda");
    h.esperar(ESPERA_BUSQUEDA_MS);

    h.cambiarRuta({ ...h.filtros(), q: "mario" });
    expect(h.texto()).toBe("mario");
    h.esperar(ESPERA_BUSQUEDA_MS);
    expect(h.aplicados).toHaveLength(1);
    expect(h.filtros().q).toBe("mario");
    h.desmontar();
  });

  it("Limpiar vacía el campo aunque hubiera un texto pendiente", () => {
    const h = montar({ ...FILTROS_VACIOS, q: "zelda" });
    h.escribir("zeld");
    h.cambiarRuta(FILTROS_VACIOS);
    expect(h.texto()).toBe("");
    h.esperar(ESPERA_BUSQUEDA_MS);
    expect(h.filtros().q).toBe("");
    h.desmontar();
  });
});
