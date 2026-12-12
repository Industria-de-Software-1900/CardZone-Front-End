import React from "react";
import { act, create } from "react-test-renderer";
import { AvisoPlan } from "./AvisoPlan";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

function textos(nodo: ReturnType<typeof create>): string[] {
  return nodo.root
    .findAllByType("Text" as never)
    .map((t) => String(t.props.children));
}

describe("AvisoPlan", () => {
  it("info: muestra el límite y cuántas quedan", () => {
    let r!: ReturnType<typeof create>;
    act(() => {
      r = create(
        <AvisoPlan estado={{ activas: 1, restantes: 1 }} variante="info" />,
      );
    });
    expect(textos(r)).toEqual([
      "Hasta 2 publicaciones activas",
      "Le queda 1 publicación",
    ]);
  });

  it("info: no se muestra si el plan no tiene límite", () => {
    let r!: ReturnType<typeof create>;
    act(() => {
      r = create(
        <AvisoPlan estado={{ activas: 4, restantes: null }} variante="info" />,
      );
    });
    expect(r.toJSON()).toBeNull();
  });

  it("limite: título, «Ahora no» y sin «Hazte Pro»", () => {
    const onAhoraNo = jest.fn();
    let r!: ReturnType<typeof create>;
    act(() => {
      r = create(
        <AvisoPlan
          estado={{ activas: 2, restantes: 0 }}
          variante="limite"
          onAhoraNo={onAhoraNo}
        />,
      );
    });
    const t = textos(r);
    expect(t).toContain("El plan Gratis permite 2 publicaciones activas");
    expect(t).toContain("Ahora no");
    expect(t.join(" ")).not.toMatch(/Hazte Pro/);
    act(() => {
      r.root.findByProps({ accessibilityLabel: "Ahora no" }).props.onPress();
    });
    expect(onAhoraNo).toHaveBeenCalledTimes(1);
  });

  it("limite sin estado (422) usa 2 por defecto", () => {
    let r!: ReturnType<typeof create>;
    act(() => {
      r = create(<AvisoPlan estado={null} variante="limite" />);
    });
    expect(textos(r)).toContain(
      "El plan Gratis permite 2 publicaciones activas",
    );
  });
});
