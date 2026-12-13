import React from "react";
import { TextInput } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { act, create, ReactTestRenderer } from "react-test-renderer";
import { TopNavBar } from "./TopNavBar";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const METRICAS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

function montar(props: React.ComponentProps<typeof TopNavBar>) {
  let renderer!: ReactTestRenderer;
  act(() => {
    renderer = create(
      <SafeAreaProvider initialMetrics={METRICAS}>
        <TopNavBar {...props} />
      </SafeAreaProvider>,
    );
  });
  const input = renderer.root.findByType(TextInput);
  return { renderer, input };
}

describe("TopNavBar: búsqueda", () => {
  it("avisa cada cambio del texto y limita a 100 caracteres", () => {
    const cambios: string[] = [];
    const { input } = montar({ onCambiarBusqueda: (t) => cambios.push(t) });

    act(() => input.props.onChangeText("poke"));

    expect(cambios).toEqual(["poke"]);
    expect(input.props.maxLength).toBe(100);
  });

  it("no llama a onBuscar mientras se escribe, solo al enviar (Enter)", () => {
    const buscados: string[] = [];
    const { input } = montar({ onBuscar: (t) => buscados.push(t) });

    act(() => input.props.onChangeText("zelda"));
    expect(buscados).toEqual([]);

    act(() => input.props.onSubmitEditing());
    expect(buscados).toEqual(["zelda"]);
  });

  it("ya no muestra el icono de lupa", () => {
    const { renderer } = montar({});

    expect(JSON.stringify(renderer.toJSON())).not.toContain("🔍");
    expect(
      renderer.root.findAllByProps({ accessibilityLabel: "Buscar" }),
    ).toHaveLength(0);
  });

  it("muestra «Avisos» con el contador cuando hay sesión", () => {
    const { renderer } = montar({
      estaAutenticado: true,
      onNotificaciones: () => undefined,
      noLeidas: 3,
    });

    expect(JSON.stringify(renderer.toJSON())).toContain("Avisos (3)");
  });

  it("arranca con el valor inicial", () => {
    const { input } = montar({ valorInicialBusqueda: "charizard" });

    expect(input.props.value).toBe("charizard");
  });
});
