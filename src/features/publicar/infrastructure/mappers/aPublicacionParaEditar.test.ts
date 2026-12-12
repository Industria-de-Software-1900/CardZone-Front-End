import { aPublicacionParaEditar } from "./publicacionMapper";

const DETALLE_CARTA = {
  id: "p-1",
  titulo: "Charizard",
  descripcion: "Impecable",
  categoria: { id: 1, codigo: "TCG_POKEMON", nombre: "Pokémon", tipo: "Carta" },
  condicionDeclarada: "NM",
  precio: 3500.5,
  modalidad: "VentaTrade",
  metodosPago: ["Transferencia", "Rara"],
  tipoEntrega: ["EnPersona", "Encomienda"],
  costoEnvio: 150,
  ciudad: "Tegucigalpa",
  fotos: [
    { url: "https://cdn.test/r.jpg", orden: 2, esReverso: true },
    { url: "https://cdn.test/f.jpg", orden: 1, esReverso: false },
  ],
  detalleTcg: {
    juegoId: 7,
    setEdicion: "Base Set",
    idioma: "Español",
    graduada: true,
  },
  detalleVideojuego: null,
};

describe("aPublicacionParaEditar", () => {
  it("convierte una carta en el borrador de los 3 pasos", () => {
    const res = aPublicacionParaEditar(DETALLE_CARTA);

    expect(res?.edicion).toEqual({ id: "p-1", categoriaId: 1 });
    const b = res?.borrador;
    expect(b?.categoria).toBe("carta");
    expect(b?.carta).toEqual({
      nombre: "Charizard",
      juegoId: "7",
      setEdicion: "Base Set",
      idiomaId: "Español",
      condicionId: "NM",
      graduada: true,
    });
    expect(b?.paso3).toEqual({
      modalidad: "VentaTrade",
      precio: "3500.5",
      metodosPago: ["Transferencia"],
      tipoEntrega: ["EnPersona", "Encomienda"],
      ciudad: "Tegucigalpa",
      costoEnvio: "150",
      descripcion: "Impecable",
    });
  });

  it("deja las fotos existentes como subidas en su slot", () => {
    const fotos = aPublicacionParaEditar(DETALLE_CARTA)?.borrador.fotos;
    expect(fotos?.[1]).toMatchObject({
      estado: "subida",
      url: "https://cdn.test/f.jpg",
    });
    expect(fotos?.[2]).toMatchObject({ estado: "subida" });
    expect(fotos?.[3]).toEqual({ estado: "vacia" });
  });

  it("convierte un videojuego", () => {
    const res = aPublicacionParaEditar({
      ...DETALLE_CARTA,
      categoria: { id: 4, tipo: "Videojuego" },
      modalidad: "Trade",
      precio: null,
      costoEnvio: 0,
      detalleTcg: null,
      detalleVideojuego: {
        plataformaId: 3,
        region: "NTSC",
        contenidoCaja: "Completo",
      },
    });
    expect(res?.edicion.categoriaId).toBe(4);
    expect(res?.borrador.categoria).toBe("videojuego");
    expect(res?.borrador.videojuego).toEqual({
      nombre: "Charizard",
      plataformaId: "3",
      regionId: "NTSC",
      contenidoId: "Completo",
      condicionId: "NM",
    });
    expect(res?.borrador.paso3.precio).toBe("");
    expect(res?.borrador.paso3.costoEnvio).toBe("");
  });

  it("rechaza categorías que el flujo no cubre y datos incompletos", () => {
    expect(
      aPublicacionParaEditar({
        ...DETALLE_CARTA,
        categoria: { id: 9, tipo: "Otro" },
      }),
    ).toBeNull();
    expect(aPublicacionParaEditar(undefined)).toBeNull();
    expect(
      aPublicacionParaEditar({ ...DETALLE_CARTA, id: undefined }),
    ).toBeNull();
  });
});
