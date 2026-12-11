import React from "react";
import { act, create, ReactTestRenderer } from "react-test-renderer";
import { crearBorradorPublicacionStore } from "../../infrastructure/store/useBorradorPublicacionStore";
import { usePublicarPaso1 } from "./usePublicarPaso1";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

function montar(store = crearBorradorPublicacionStore()) {
  let actual!: ReturnType<typeof usePublicarPaso1>;
  let renderer!: ReactTestRenderer;

  const ComponentePrueba = () => {
    actual = usePublicarPaso1(store);
    return null;
  };

  act(() => {
    renderer = create(React.createElement(ComponentePrueba));
  });

  return {
    hook: () => actual,
    store,
    desmontar: () => {
      act(() => {
        renderer.unmount();
      });
    },
  };
}

describe("usePublicarPaso1", () => {
  it("inicia en categoría Carta con Siguiente deshabilitado (esValido = false)", () => {
    const { hook, desmontar } = montar();

    expect(hook().categoria).toBe("carta");
    expect(hook().esValido).toBe(false);

    desmontar();
  });

  it("habilita Siguiente solo cuando se completan todos los campos obligatorios de Carta", () => {
    const { hook, desmontar } = montar();

    act(() => {
      hook().cambiarCarta("nombre", "Pikachu Illustrator");
      hook().cambiarCarta("juegoId", "pokemon");
      hook().cambiarCarta("setEdicion", "Promo 1998");
      hook().cambiarCarta("idiomaId", "jp");
      hook().cambiarCarta("condicionId", "mint");
    });

    expect(hook().esValido).toBe(false);

    act(() => {
      hook().cambiarCarta("graduada", true);
    });

    expect(hook().esValido).toBe(true);
    desmontar();
  });

  it("cambia de tab a Videojuego y valida sus propios campos", () => {
    const { hook, desmontar } = montar();

    act(() => {
      hook().seleccionarCategoria("videojuego");
    });

    expect(hook().categoria).toBe("videojuego");
    expect(hook().esValido).toBe(false);

    act(() => {
      hook().cambiarVideojuego("nombre", "Silent Hill 2");
      hook().cambiarVideojuego("plataformaId", "ps2");
      hook().cambiarVideojuego("regionId", "ntsc-u");
      hook().cambiarVideojuego("contenidoId", "cib");
      hook().cambiarVideojuego("condicionId", "nm");
    });

    expect(hook().esValido).toBe(true);
    desmontar();
  });

  it("conserva el borrador en memoria al desmontar y volver desde el Paso 2", () => {
    const storeCompartido = crearBorradorPublicacionStore();
    const primeraVisita = montar(storeCompartido);

    act(() => {
      primeraVisita.hook().cambiarCarta("nombre", "Blue-Eyes White Dragon");
      primeraVisita.hook().cambiarCarta("juegoId", "yugioh");
      primeraVisita.hook().cambiarCarta("setEdicion", "LOB");
      primeraVisita.hook().cambiarCarta("idiomaId", "en");
      primeraVisita.hook().cambiarCarta("condicionId", "nm");
      primeraVisita.hook().cambiarCarta("graduada", false);
    });

    primeraVisita.desmontar();

    const regresoDesdePaso2 = montar(storeCompartido);

    expect(regresoDesdePaso2.hook().categoria).toBe("carta");
    expect(regresoDesdePaso2.hook().carta).toEqual({
      nombre: "Blue-Eyes White Dragon",
      juegoId: "yugioh",
      setEdicion: "LOB",
      idiomaId: "en",
      condicionId: "nm",
      graduada: false,
    });
    expect(regresoDesdePaso2.hook().esValido).toBe(true);

    regresoDesdePaso2.desmontar();
  });
});
