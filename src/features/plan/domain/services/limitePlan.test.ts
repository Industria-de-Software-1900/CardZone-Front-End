import {
  limiteAlcanzado,
  limiteTotal,
  textoLimite,
  textoRestantes,
  tieneLimite,
  tituloLimiteAlcanzado,
} from "./limitePlan";

describe("limitePlan", () => {
  it("detecta el límite alcanzado solo con restantes en 0", () => {
    expect(limiteAlcanzado({ activas: 2, restantes: 0 })).toBe(true);
    expect(limiteAlcanzado({ activas: 1, restantes: 1 })).toBe(false);
    expect(limiteAlcanzado({ activas: 9, restantes: null })).toBe(false);
  });

  it("sin restantes no hay límite", () => {
    expect(tieneLimite({ activas: 5, restantes: null })).toBe(false);
  });

  it("calcula el total con activas + restantes", () => {
    expect(limiteTotal({ activas: 1, restantes: 1 })).toBe(2);
    expect(limiteTotal(null)).toBe(2);
  });

  it("arma los textos", () => {
    expect(textoLimite(2)).toBe("Hasta 2 publicaciones activas");
    expect(textoRestantes(2)).toBe("Le quedan 2 publicaciones");
    expect(textoRestantes(1)).toBe("Le queda 1 publicación");
    expect(textoRestantes(0)).toBe("Ya no le quedan publicaciones disponibles");
    expect(tituloLimiteAlcanzado(2)).toBe(
      "El plan Gratis permite 2 publicaciones activas",
    );
  });
});
