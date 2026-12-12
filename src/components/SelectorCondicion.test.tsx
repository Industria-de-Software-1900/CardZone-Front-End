import React from "react";
import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { coloresCondicion } from "../theme/tokens";
import { EtiquetaCondicion } from "./EtiquetaCondicion";
import { SelectorCondicion, type OpcionCondicion } from "./SelectorCondicion";

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const OPCIONES: OpcionCondicion[] = [
  {
    id: "NM",
    etiqueta: "Near Mint",
    descripcion:
      "Como nueva, sin marcas. Puede tener mínimos detalles de fábrica.",
    fotoUrl: "https://cdn/nm.jpg",
  },
  { id: "DMG", etiqueta: "Damaged", descripcion: "Dobleces o roturas." },
];

const textos = (r: ReactTestRenderer) =>
  r.root
    .findAll((n) => typeof n.props.children === "string")
    .map((n) => n.props.children as string);

function montar(valorId: string | null = null) {
  const seleccionados: string[] = [];
  let cerrado = 0;
  let r!: ReactTestRenderer;
  act(() => {
    r = create(
      <SelectorCondicion
        label="Condición"
        opciones={OPCIONES}
        valorId={valorId}
        onSeleccionar={(id) => seleccionados.push(id)}
        onCerrar={() => cerrado++}
      />,
    );
  });
  return { r, seleccionados, cerrado: () => cerrado };
}

describe("SelectorCondicion", () => {
  it("muestra cada nivel con su descripción corta", () => {
    const { r } = montar();
    expect(textos(r)).toEqual(
      expect.arrayContaining([
        "Near Mint",
        "Como nueva, sin marcas.",
        "Damaged",
        "Dobleces o roturas.",
      ]),
    );
    expect(textos(r)).not.toContain(OPCIONES[0]!.descripcion);
  });

  it("selecciona un nivel y marca el campo como tocado", () => {
    const { r, seleccionados, cerrado } = montar("NM");
    const radios = r.root.findAll(
      (n) => n.props.accessibilityRole === "radio" && n.props.onPress,
    );
    expect(radios[0]!.props.accessibilityState).toEqual({ checked: true });
    act(() => radios[radios.length - 1]!.props.onPress());
    expect(seleccionados).toEqual(["DMG"]);
    expect(cerrado()).toBe(1);
  });

  it("«Ver guía» abre la guía con foto de ejemplo y descripción completa", () => {
    const { r } = montar();
    const enlace = r.root.find(
      (n) => n.props.accessibilityRole === "link" && n.props.onPress,
    );
    act(() => enlace.props.onPress());
    expect(textos(r)).toContain("Guía de condiciones");
    expect(textos(r)).toContain(OPCIONES[0]!.descripcion);
    expect(
      r.root.findAll((n) => n.props.source?.uri === "https://cdn/nm.jpg")
        .length,
    ).toBeGreaterThan(0);
    expect(textos(r)).toContain("Sin foto de ejemplo");
  });
});

describe("EtiquetaCondicion", () => {
  const fondo = (codigo: string) => {
    let r!: ReactTestRenderer;
    act(() => {
      r = create(<EtiquetaCondicion codigo={codigo} verificada />);
    });
    const vista = r.root.find((n) => Array.isArray(n.props.style));
    return {
      color: (vista.props.style as object[]).reduce(
        (a, b) => ({ ...a, ...(b || {}) }),
        {},
      ) as { backgroundColor?: string },
      textos: textos(r),
    };
  };

  it("usa el color del nivel en la escala del sistema de diseño", () => {
    expect(fondo("NM").color.backgroundColor).toBe(coloresCondicion[1]);
    expect(fondo("DMG").color.backgroundColor).toBe(coloresCondicion[5]);
    expect(fondo("SELLADO").color.backgroundColor).toBe(coloresCondicion[1]);
  });

  it("antepone ✓ cuando está verificada", () => {
    expect(fondo("LP").textos).toContain("✓ LP");
  });
});
