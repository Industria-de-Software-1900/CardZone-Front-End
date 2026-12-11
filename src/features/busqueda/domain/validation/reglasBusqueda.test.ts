import {
  MAX_TEXTO_BUSQUEDA,
  normalizarTexto,
  validarTextoBusqueda,
} from "./reglasBusqueda";

describe("reglasBusqueda", () => {
  it("normaliza espacios al inicio, al final y repetidos", () => {
    expect(normalizarTexto("  poke   mon ")).toBe("poke mon");
    expect(normalizarTexto("   ")).toBe("");
  });

  it("acepta hasta 100 caracteres y rechaza más", () => {
    expect(
      validarTextoBusqueda("a".repeat(MAX_TEXTO_BUSQUEDA)),
    ).toBeUndefined();
    expect(validarTextoBusqueda("a".repeat(MAX_TEXTO_BUSQUEDA + 1))).toMatch(
      /100/,
    );
  });
});
