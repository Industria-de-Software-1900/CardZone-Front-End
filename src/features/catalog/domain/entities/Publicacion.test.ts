import {
  accionesDisponibles,
  datosDeCategoria,
  etiquetaCondicion,
  etiquetaEstado,
  type DetallePublicacion,
} from "./Publicacion";

function detalle(
  cambios: Partial<DetallePublicacion> = {},
): DetallePublicacion {
  return {
    id: "p1",
    titulo: "Charizard",
    descripcion: null,
    estado: "Activa",
    categoria: { id: "1", nombre: "Cartas TCG", tipo: "carta" },
    condicionDeclarada: "LP",
    condicionVerificada: null,
    precio: 3500,
    modalidad: "Venta",
    metodosPago: [],
    tipoEntrega: [],
    costoEnvio: 0,
    ciudad: "",
    fotos: [],
    carta: null,
    videojuego: null,
    vendedor: {
      id: "v1",
      nombreUsuario: "ash",
      fotoUrl: null,
      calificacion: null,
      ventasCompletadas: 0,
    },
    ...cambios,
  };
}

describe("accionesDisponibles", () => {
  it("Venta activa: comprar, ofertar y escribir; trade oculto en el MVP", () => {
    expect(accionesDisponibles("Venta", "Activa")).toEqual({
      comprar: true,
      hacerOferta: true,
      proponerTrade: false,
      escribirVendedor: true,
    });
  });

  it("VentaTrade activa: igual que Venta (el trade sigue oculto)", () => {
    expect(accionesDisponibles("VentaTrade", "Activa")).toMatchObject({
      comprar: true,
      hacerOferta: true,
      proponerTrade: false,
    });
  });

  it("Trade solo deja escribir al vendedor", () => {
    expect(accionesDisponibles("Trade", "Activa")).toEqual({
      comprar: false,
      hacerOferta: false,
      proponerTrade: false,
      escribirVendedor: true,
    });
  });

  it.each(["Pausada", "EnNegociacion", "Vendida", "Oculta"])(
    "con el anuncio %s no se puede comprar ni ofertar",
    (estado) => {
      expect(accionesDisponibles("Venta", estado)).toMatchObject({
        comprar: false,
        hacerOferta: false,
        escribirVendedor: true,
      });
    },
  );
});

describe("etiquetaEstado", () => {
  it("describe el estado y cae en «no disponible» si es desconocido", () => {
    expect(etiquetaEstado("Vendida")).toBe("vendido");
    expect(etiquetaEstado("Pausada")).toBe("pausado");
    expect(etiquetaEstado("Otro")).toBe("no disponible");
  });
});

describe("etiquetaCondicion", () => {
  it("si el verificador cambió la condición, conserva la declarada", () => {
    expect(etiquetaCondicion(detalle({ condicionVerificada: "NM" }))).toEqual({
      codigo: "NM",
      verificada: true,
      declarada: "LP",
    });
  });

  it("si la verificada coincide, no repite la declarada", () => {
    expect(
      etiquetaCondicion(detalle({ condicionVerificada: "lp" })).declarada,
    ).toBeNull();
  });

  it("sin verificación se muestra la declarada como tal", () => {
    expect(etiquetaCondicion(detalle())).toEqual({
      codigo: "LP",
      verificada: false,
      declarada: null,
    });
  });
});

describe("datosDeCategoria", () => {
  it("carta: juego, set, número, idioma y graduada; omite lo vacío", () => {
    const d = detalle({
      carta: {
        juego: "Pokémon",
        setEdicion: "Base",
        numeroCarta: null,
        idioma: "Español",
        graduada: false,
      },
    });
    expect(datosDeCategoria(d)).toEqual([
      ["Categoría", "Cartas TCG"],
      ["Juego", "Pokémon"],
      ["Set / edición", "Base"],
      ["Idioma", "Español"],
      ["Graduada", "No"],
    ]);
  });

  it("videojuego: plataforma, región y contenido", () => {
    const d = detalle({
      categoria: { id: "2", nombre: "Videojuegos", tipo: "videojuego" },
      videojuego: {
        plataforma: "PlayStation 5",
        region: "NTSC-U",
        contenidoCaja: "Completo en caja",
      },
    });
    expect(datosDeCategoria(d)).toEqual([
      ["Categoría", "Videojuegos"],
      ["Plataforma", "PlayStation 5"],
      ["Región", "NTSC-U"],
      ["Contenido", "Completo en caja"],
    ]);
  });
});
