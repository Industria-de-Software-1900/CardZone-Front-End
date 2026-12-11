import React from "react";
import { act, create, ReactTestRenderer } from "react-test-renderer";
import {
  SIN_FILTROS,
  type OpcionesFiltro,
} from "../../domain/entities/FiltrosBusqueda";
import { usePanelFiltros } from "./usePanelFiltros";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

function montar(aplicados: OpcionesFiltro = SIN_FILTROS) {
  const aplicadas: OpcionesFiltro[] = [];
  let actual!: ReturnType<typeof usePanelFiltros>;
  let renderer!: ReactTestRenderer;
  const Prueba = () => {
    actual = usePanelFiltros(aplicados, (f) => aplicadas.push(f));
    return null;
  };
  act(() => {
    renderer = create(React.createElement(Prueba));
  });
  return {
    panel: () => actual,
    aplicadas,
    desmontar: () => act(() => renderer.unmount()),
  };
}

describe("usePanelFiltros", () => {
  it("abre con los filtros ya aplicados", () => {
    const { panel, desmontar } = montar({
      ...SIN_FILTROS,
      juego: 3,
      precioMin: 100,
    });

    act(() => panel().abrir());

    expect(panel().abierto).toBe(true);
    expect(panel().borrador.juego).toBe(3);
    expect(panel().precioMin).toBe("100");
    desmontar();
  });

  it("no aplica nada hasta pulsar Aplicar; entonces entrega el borrador y cierra", () => {
    const { panel, aplicadas, desmontar } = montar();
    act(() => panel().abrir());

    act(() => panel().cambiar({ juego: 3, soloVerificados: true }));
    act(() => panel().cambiarPrecioMin("100"));
    act(() => panel().cambiarPrecioMax("L 3,500.00"));
    expect(aplicadas).toHaveLength(0);

    act(() => panel().aplicar());

    expect(aplicadas).toEqual([
      {
        ...SIN_FILTROS,
        juego: 3,
        soloVerificados: true,
        precioMin: 100,
        precioMax: 3500,
      },
    ]);
    expect(panel().abierto).toBe(false);
    desmontar();
  });

  it("con el máximo menor que el mínimo muestra el error y no aplica", () => {
    const { panel, aplicadas, desmontar } = montar();
    act(() => panel().abrir());

    act(() => panel().cambiarPrecioMin("500"));
    act(() => panel().cambiarPrecioMax("100"));

    expect(panel().puedeAplicar).toBe(false);
    expect(panel().errores.precioMax).toMatch(/menor que el mínimo/);
    act(() => panel().aplicar());
    expect(aplicadas).toHaveLength(0);
    expect(panel().abierto).toBe(true);
    desmontar();
  });

  it("Limpiar vacía el borrador (y los precios) pero conserva el orden", () => {
    const { panel, desmontar } = montar({
      ...SIN_FILTROS,
      juego: 3,
      precioMax: 90,
      orden: "fecha",
    });
    act(() => panel().abrir());

    act(() => panel().limpiar());

    expect(panel().borrador).toEqual({ ...SIN_FILTROS, orden: "fecha" });
    expect(panel().precioMax).toBe("");
    desmontar();
  });

  it("cerrar descarta el borrador", () => {
    const { panel, aplicadas, desmontar } = montar();
    act(() => panel().abrir());
    act(() => panel().cambiar({ juego: 3 }));

    act(() => panel().cerrar());
    act(() => panel().abrir());

    expect(panel().borrador.juego).toBeNull();
    expect(aplicadas).toHaveLength(0);
    desmontar();
  });
});
