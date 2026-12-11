import {
  crearBorradorInicial,
  type BorradorPublicacion,
} from "../entities/BorradorPublicacion";
import { esPaso1Completo, validarPaso1 } from "./reglasPaso1";

describe("reglasPaso1", () => {
  it("exige todos los campos obligatorios para Carta", () => {
    const borrador = crearBorradorInicial();

    const errores = validarPaso1(borrador);

    expect(esPaso1Completo(borrador)).toBe(false);
    expect(errores.nombre).toBeDefined();
    expect(errores.juegoId).toBeDefined();
    expect(errores.setEdicion).toBeDefined();
    expect(errores.idiomaId).toBeDefined();
    expect(errores.condicionId).toBeDefined();
    expect(errores.graduada).toBeDefined();
  });

  it("valida Carta completa cuando todos los campos obligatorios están llenos", () => {
    const borrador: BorradorPublicacion = {
      ...crearBorradorInicial(),
      categoria: "carta",
      carta: {
        nombre: "Charizard Holo",
        juegoId: "pokemon",
        setEdicion: "Base Set",
        idiomaId: "es",
        condicionId: "mint",
        graduada: false,
      },
    };

    expect(validarPaso1(borrador)).toEqual({});
    expect(esPaso1Completo(borrador)).toBe(true);
  });

  it("cambia la estrategia a Videojuego y exige plataforma, región, contenido y condición", () => {
    const borrador: BorradorPublicacion = {
      ...crearBorradorInicial(),
      categoria: "videojuego",
    };

    const errores = validarPaso1(borrador);

    expect(esPaso1Completo(borrador)).toBe(false);
    expect(errores.nombre).toBeDefined();
    expect(errores.plataformaId).toBeDefined();
    expect(errores.regionId).toBeDefined();
    expect(errores.contenidoId).toBeDefined();
    expect(errores.condicionId).toBeDefined();
    expect(errores.juegoId).toBeUndefined();
    expect(errores.graduada).toBeUndefined();
  });

  it("valida Videojuego completo cuando sus 5 campos obligatorios están llenos", () => {
    const borrador: BorradorPublicacion = {
      ...crearBorradorInicial(),
      categoria: "videojuego",
      videojuego: {
        nombre: "Super Mario 64",
        plataformaId: "n64",
        regionId: "ntsc-u",
        contenidoId: "cib",
        condicionId: "nm",
      },
    };

    expect(validarPaso1(borrador)).toEqual({});
    expect(esPaso1Completo(borrador)).toBe(true);
  });
});
