import { aCatalogosPublicacion } from "./catalogosMapper";

describe("aCatalogosPublicacion – guía de condiciones", () => {
  it("ordena los niveles y conserva descripción y foto de ejemplo", () => {
    const catalogos = aCatalogosPublicacion({
      categorias: [],
      guiaCondiciones: {
        Carta: [
          {
            tipo: "Carta",
            codigo: "LP",
            nombre: "Lightly Played",
            descripcion: "Desgaste leve.",
            fotoUrl: "https://cdn/lp.jpg",
            orden: 2,
          },
          {
            tipo: "Carta",
            codigo: "NM",
            nombre: "Near Mint",
            descripcion: "Como nueva.",
            fotoUrl: null,
            orden: 1,
          },
        ],
        Videojuego: [{ codigo: "CIB", nombre: "Completo en caja", orden: 2 }],
      },
    });
    expect(catalogos?.condicionesCarta).toEqual([
      { id: "NM", etiqueta: "Near Mint", descripcion: "Como nueva." },
      {
        id: "LP",
        etiqueta: "Lightly Played",
        descripcion: "Desgaste leve.",
        fotoUrl: "https://cdn/lp.jpg",
      },
    ]);
    expect(catalogos?.condicionesVideojuego).toEqual([
      { id: "CIB", etiqueta: "Completo en caja" },
    ]);
  });
});
