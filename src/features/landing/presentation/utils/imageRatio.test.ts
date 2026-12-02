import { resolveImageAspectRatio } from "./imageRatio";

describe("resolveImageAspectRatio", () => {
  it("retorna el fallback cuando la fuente es undefined", () => {
    expect(resolveImageAspectRatio(undefined, 1.5)).toBe(1.5);
  });

  it("calcula el ratio cuando la imagen provee ancho y alto válidos", () => {
    expect(resolveImageAspectRatio({ width: 1600, height: 800 }, 1.5)).toBe(2);
  });

  it("retorna el fallback cuando ancho o alto son cero o inválidos", () => {
    expect(resolveImageAspectRatio({ width: 0, height: 800 }, 1.75)).toBe(1.75);
    expect(resolveImageAspectRatio({ width: 800, height: 0 }, 1.75)).toBe(1.75);
  });
});
