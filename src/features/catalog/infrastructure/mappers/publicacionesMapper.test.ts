import { datosDeCategoria } from "../../domain/entities/Publicacion";
import {
  aDetalle,
  aOpcionesFiltro,
  aPaginaResultados,
  aPortada,
  aSimilares,
} from "./publicacionesMapper";

const tarjeta = {
  id: "a1",
  titulo: "Charizard Base Set",
  precio: 2500,
  modalidad: "VentaTrade",
  fotoUrl: "https://cdn/x.jpg",
  condicion: "NM",
  ciudad: "San Pedro Sula",
  verificada: true,
};

describe("aPortada", () => {
  it("mapea secciones y descarta tarjetas incompletas", () => {
    const portada = aPortada({
      secciones: [
        {
          clave: "cartas",
          titulo: "Cartas",
          publicaciones: [tarjeta, { id: "sin-titulo" }],
        },
        { clave: "recientes", titulo: "Recientes", publicaciones: [] },
      ],
    });
    expect(portada).toEqual([
      {
        clave: "cartas",
        titulo: "Cartas",
        publicaciones: [{ ...tarjeta, modalidad: "VentaTrade" }],
      },
      { clave: "recientes", titulo: "Recientes", publicaciones: [] },
    ]);
  });

  it("precio null (solo trade) y respuesta inválida", () => {
    expect(
      aPortada({
        secciones: [
          { clave: "x", publicaciones: [{ ...tarjeta, precio: null }] },
        ],
      })?.[0]?.publicaciones[0]?.precio,
    ).toBeNull();
    expect(aPortada({})).toBeNull();
    expect(aPortada("html de error")).toBeNull();
  });
});

describe("resultados de búsqueda y similares", () => {
  const resultado = {
    id: "b2",
    titulo: "Zelda OoT",
    precio: 800,
    modalidad: "Venta",
    condicionDeclarada: "CIB",
    condicionVerificada: null,
    ciudad: "Tegucigalpa",
    fotoPrincipal: "https://cdn/z.jpg",
    creadoEn: "2026-12-01T00:00:00Z",
    vendedor: { id: "v", nombreUsuario: "ana" },
  };

  it("usa la condición declarada si no hay verificada", () => {
    const p = aPaginaResultados({
      items: [resultado],
      pagina: 2,
      tamanoPagina: 20,
      total: 41,
    });
    expect(p).toEqual({
      items: [
        {
          id: "b2",
          titulo: "Zelda OoT",
          precio: 800,
          modalidad: "Venta",
          fotoUrl: "https://cdn/z.jpg",
          condicion: "CIB",
          verificada: false,
          ciudad: "Tegucigalpa",
        },
      ],
      pagina: 2,
      tamanoPagina: 20,
      total: 41,
    });
  });

  it("prefiere la condición verificada y lee fotoPortadaUrl en similares", () => {
    const [s] = aSimilares([
      {
        ...resultado,
        condicionVerificada: "NM",
        fotoPrincipal: undefined,
        fotoPortadaUrl: "https://cdn/s.jpg",
      },
    ]);
    expect(s).toMatchObject({
      condicion: "NM",
      verificada: true,
      fotoUrl: "https://cdn/s.jpg",
    });
    expect(aSimilares(null)).toEqual([]);
  });
});

describe("aDetalle", () => {
  const detalle = {
    id: "c3",
    titulo: "Pikachu Illustrator",
    descripcion: "Impecable",
    estado: "Pausada",
    categoria: { id: 1, codigo: "tcg", nombre: "Cartas", tipo: "Carta" },
    condicionDeclarada: "NM",
    condicionVerificada: null,
    precio: 99999,
    modalidad: "Venta",
    metodosPago: ["Transferencia", "ContraEntrega"],
    tipoEntrega: ["Encomienda"],
    costoEnvio: 120,
    ciudad: "Tegucigalpa",
    fotos: [
      { id: "f2", url: "https://cdn/2.jpg", orden: 2, esReverso: true },
      { id: "f1", url: "https://cdn/1.jpg", orden: 1, esReverso: false },
    ],
    detalleTcg: {
      juegoId: 3,
      juego: "Pokémon",
      setEdicion: "Promo",
      numeroCarta: null,
      idioma: "Japonés",
      graduada: true,
    },
    detalleVideojuego: null,
    vendedor: {
      id: "v1",
      nombreUsuario: "ash",
      fotoUrl: null,
      calificacion: 4.5,
      ventasCompletadas: 12,
    },
  };

  it("ordena las fotos y mapea categoría, vendedor y datos de carta", () => {
    const d = aDetalle(detalle)!;
    expect(d.fotos.map((f) => f.id)).toEqual(["f1", "f2"]);
    expect(d.fotos.map((f) => f.esReverso)).toEqual([false, true]);
    expect(d.estado).toBe("Pausada");
    expect(d.categoria).toEqual({ id: "1", nombre: "Cartas", tipo: "carta" });
    expect(d.vendedor).toEqual({
      id: "v1",
      nombreUsuario: "ash",
      fotoUrl: null,
      calificacion: 4.5,
      ventasCompletadas: 12,
    });
    expect(datosDeCategoria(d)).toEqual([
      ["Categoría", "Cartas"],
      ["Juego", "Pokémon"],
      ["Set / edición", "Promo"],
      ["Idioma", "Japonés"],
      ["Graduada", "Sí"],
    ]);
  });

  it("sin estado en la respuesta se considera activo", () => {
    expect(aDetalle({ ...detalle, estado: undefined })?.estado).toBe("Activa");
  });

  it("sin vendedor o id la respuesta se considera inválida", () => {
    expect(aDetalle({ ...detalle, vendedor: null })).toBeNull();
    expect(aDetalle({ ...detalle, id: undefined })).toBeNull();
  });
});

describe("aOpcionesFiltro", () => {
  it("toma categorías, juegos, plataformas y la guía de condiciones por tipo", () => {
    const o = aOpcionesFiltro({
      categorias: [
        { id: 1, codigo: "tcg", nombre: "Cartas", tipo: "Carta", orden: 1 },
        {
          id: 2,
          codigo: "vj",
          nombre: "Videojuegos",
          tipo: "Videojuego",
          orden: 2,
        },
      ],
      juegos: [{ id: 3, nombre: "Pokémon" }],
      plataformas: [{ id: 7, nombre: "N64" }],
      idiomas: ["Español"],
      regiones: ["PAL"],
      guiaCondiciones: {
        Carta: [{ tipo: "Carta", codigo: "NM", nombre: "Near Mint" }],
        Videojuego: [{ tipo: "Videojuego", codigo: "CIB", nombre: "Completo" }],
      },
    });
    expect(o).toEqual({
      categorias: [
        { id: "1", etiqueta: "Cartas", tipo: "carta" },
        { id: "2", etiqueta: "Videojuegos", tipo: "videojuego" },
      ],
      juegos: [{ id: "3", etiqueta: "Pokémon" }],
      plataformas: [{ id: "7", etiqueta: "N64" }],
      condiciones: {
        carta: [{ id: "NM", etiqueta: "Near Mint (NM)" }],
        videojuego: [{ id: "CIB", etiqueta: "Completo (CIB)" }],
      },
    });
  });
});
