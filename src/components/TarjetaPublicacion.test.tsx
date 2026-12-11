import React from "react";
import { act, create, ReactTestRenderer } from "react-test-renderer";
import { TarjetaPublicacion } from "./TarjetaPublicacion";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

describe("TarjetaPublicacion", () => {
  it("muestra título, precio y condición, y avisa al pulsarla", () => {
    let pulsada = false;
    let r!: ReactTestRenderer;
    act(() => {
      r = create(
        <TarjetaPublicacion
          titulo="Charizard VMAX"
          precioTexto="L 3,500.00"
          condicion="NM"
          fotoUrl={null}
          onPress={() => (pulsada = true)}
        />,
      );
    });

    const json = JSON.stringify(r.toJSON());
    expect(json).toContain("Charizard VMAX");
    expect(json).toContain("L 3,500.00");
    expect(json).toContain("NM");
    expect(json).toContain("Sin foto");

    act(() =>
      r.root.findByProps({ accessibilityRole: "button" }).props.onPress(),
    );
    expect(pulsada).toBe(true);
  });

  it("el texto accesible resume el anuncio", () => {
    let r!: ReactTestRenderer;
    act(() => {
      r = create(
        <TarjetaPublicacion
          titulo="Zelda"
          precioTexto="Acepta trade"
          fotoUrl="https://x/y.jpg"
          onPress={() => {}}
        />,
      );
    });
    expect(
      r.root.findByProps({ accessibilityRole: "button" }).props
        .accessibilityLabel,
    ).toBe("Zelda, Acepta trade");
  });
});
