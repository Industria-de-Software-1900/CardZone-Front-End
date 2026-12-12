import { descripcionCorta, nivelCondicion, textoCondicion } from "./condicion";

describe("condición", () => {
  it("asigna el nivel según la escala de cartas y de videojuegos", () => {
    expect(nivelCondicion("NM")).toBe(1);
    expect(nivelCondicion("dmg")).toBe(5);
    expect(nivelCondicion("SELLADO")).toBe(1);
    expect(nivelCondicion("SOLO_MEDIO")).toBe(4);
    expect(nivelCondicion("Mint")).toBeNull();
  });

  it("muestra un texto corto legible", () => {
    expect(textoCondicion("lp")).toBe("LP");
    expect(textoCondicion("SIN_MANUAL")).toBe("Sin manual");
    expect(textoCondicion("Otra")).toBe("OTRA");
  });

  it("recorta la descripción a la primera oración o en una palabra", () => {
    expect(descripcionCorta("Como nueva. Sin marcas visibles.")).toBe(
      "Como nueva.",
    );
    expect(descripcionCorta("uno dos tres cuatro", 10)).toBe("uno dos…");
  });
});
