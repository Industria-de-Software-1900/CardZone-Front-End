import React from "react";
import { act, create, ReactTestRenderer } from "react-test-renderer";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { BarraInferior, type PestanaInferior } from "./BarraInferior";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const metricas = {
  frame: { x: 0, y: 0, width: 390, height: 800 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

function montar(
  activa: PestanaInferior,
  onSeleccionar: (p: PestanaInferior) => void,
) {
  let r!: ReactTestRenderer;
  act(() => {
    r = create(
      <SafeAreaProvider initialMetrics={metricas}>
        <BarraInferior activa={activa} onSeleccionar={onSeleccionar} />
      </SafeAreaProvider>,
    );
  });
  return r;
}

describe("BarraInferior", () => {
  it("muestra las cuatro pestañas y marca la activa", () => {
    const r = montar("explorar", () => {});
    const pestanas = r.root
      .findAllByProps({ accessibilityRole: "tab" })
      .filter((n) => typeof n.type === "string");
    expect(pestanas.map((p) => p.props.accessibilityLabel)).toEqual([
      "Inicio",
      "Explorar",
      "Vender",
      "Mi Perfil",
    ]);
    expect(
      r.root.findByProps({ accessibilityLabel: "Explorar" }).props
        .accessibilityState,
    ).toEqual({ selected: true });
  });

  it("avisa qué pestaña se pulsó", () => {
    const pulsadas: PestanaInferior[] = [];
    const r = montar("inicio", (p) => pulsadas.push(p));
    act(() =>
      r.root.findByProps({ accessibilityLabel: "Vender" }).props.onPress(),
    );
    expect(pulsadas).toEqual(["vender"]);
  });
});
