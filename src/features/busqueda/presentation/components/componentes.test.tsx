import React from "react";
import { act, create, ReactTestRenderer } from "react-test-renderer";
import { ChipsFiltrosActivos } from "./ChipsFiltrosActivos";
import { EstadoSinResultados } from "./EstadoSinResultados";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

function renderizar(elemento: React.ReactElement): ReactTestRenderer {
  let renderer!: ReactTestRenderer;
  act(() => {
    renderer = create(elemento);
  });
  return renderer;
}

const textos = (r: ReactTestRenderer) => JSON.stringify(r.toJSON());

describe("ChipsFiltrosActivos", () => {
  it("no muestra nada sin filtros", () => {
    const r = renderizar(
      <ChipsFiltrosActivos filtros={[]} onQuitar={() => {}} />,
    );
    expect(r.toJSON()).toBeNull();
  });

  it("cada chip se quita al pulsarlo y tiene etiqueta accesible", () => {
    const quitados: string[] = [];
    const r = renderizar(
      <ChipsFiltrosActivos
        filtros={[
          { clave: "juego", etiqueta: "Pokémon" },
          { clave: "ciudad", etiqueta: "Tegucigalpa" },
        ]}
        onQuitar={(c) => quitados.push(c)}
      />,
    );

    const chip = r.root.findByProps({
      accessibilityLabel: "Quitar filtro Pokémon",
    });
    act(() => chip.props.onPress());

    expect(quitados).toEqual(["juego"]);
    expect(textos(r)).toContain("Tegucigalpa");
  });
});

describe("EstadoSinResultados", () => {
  it("con filtros sugiere quitarlos y ofrece el botón", () => {
    let quitado = false;
    const r = renderizar(
      <EstadoSinResultados
        consulta="zzz"
        hayFiltros
        onQuitarFiltros={() => (quitado = true)}
      />,
    );

    expect(textos(r)).toMatch(/Quite algún filtro/);
    act(() =>
      r.root
        .findByProps({ accessibilityLabel: "Quitar filtros" })
        .props.onPress(),
    );
    expect(quitado).toBe(true);
  });

  it("sin filtros no ofrece quitar filtros", () => {
    const r = renderizar(
      <EstadoSinResultados
        consulta="zzz"
        hayFiltros={false}
        onQuitarFiltros={() => {}}
      />,
    );
    expect(
      r.root.findAllByProps({ accessibilityLabel: "Quitar filtros" }),
    ).toHaveLength(0);
  });
});
