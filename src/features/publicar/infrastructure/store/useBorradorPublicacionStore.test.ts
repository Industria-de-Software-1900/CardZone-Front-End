import { FOTO_VACIA } from "../../domain/entities/FotoPublicacion";
import { crearBorradorPublicacionStore } from "./useBorradorPublicacionStore";

const archivo = {
  uri: "file:///f.jpg",
  nombre: "f.jpg",
  mimeType: "image/jpeg",
  tamanoBytes: 100,
};

describe("borrador de publicación: fotos", () => {
  it("inicia con los 4 slots vacíos", () => {
    const store = crearBorradorPublicacionStore();
    expect(store.getState().borrador.fotos).toEqual({
      1: FOTO_VACIA,
      2: FOTO_VACIA,
      3: FOTO_VACIA,
      4: FOTO_VACIA,
    });
  });

  it("establecerFoto cambia solo su slot y conserva los datos del Paso 1", () => {
    const store = crearBorradorPublicacionStore();
    store.getState().actualizarCarta("nombre", "Charizard");

    store.getState().establecerFoto(2, {
      estado: "subida",
      archivo,
      url: "https://cdn.test/r.jpg",
    });

    const { borrador } = store.getState();
    expect(borrador.fotos[2]).toMatchObject({ estado: "subida" });
    expect(borrador.fotos[1]).toEqual(FOTO_VACIA);
    expect(borrador.carta.nombre).toBe("Charizard");
  });

  it("reiniciar limpia también las fotos", () => {
    const store = crearBorradorPublicacionStore();
    store.getState().establecerFoto(1, { estado: "subiendo", archivo });
    store.getState().reiniciar();
    expect(store.getState().borrador.fotos[1]).toEqual(FOTO_VACIA);
  });
});

describe("borrador de publicación: edición", () => {
  it("iniciarEdicion carga el borrador y reiniciar sale del modo edición", () => {
    const store = crearBorradorPublicacionStore();
    expect(store.getState().edicion).toBeNull();

    const base = store.getState().borrador;
    store
      .getState()
      .iniciarEdicion(
        { id: "p-1", categoriaId: 2 },
        { ...base, categoria: "videojuego" },
      );
    expect(store.getState().edicion).toEqual({ id: "p-1", categoriaId: 2 });
    expect(store.getState().borrador.categoria).toBe("videojuego");

    store.getState().reiniciar();
    expect(store.getState().edicion).toBeNull();
    expect(store.getState().borrador.categoria).toBe("carta");
  });
});
