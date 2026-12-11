import {
  borradorCompleto,
  catalogosReales,
} from "../../testing/borradorCompleto";
import { FOTO_VACIA } from "../entities/FotoPublicacion";
import { construirNuevaPublicacion } from "./construirNuevaPublicacion";

describe("construirNuevaPublicacion", () => {
  it("convierte el borrador de carta a lo que espera el backend", () => {
    const res = construirNuevaPublicacion(
      borradorCompleto(),
      catalogosReales(),
    );

    expect(res).toEqual({
      ok: true,
      value: {
        titulo: "Charizard",
        descripcion: "Impecable",
        categoriaId: 1,
        condicionDeclarada: "NM",
        detalle: {
          tipo: "carta",
          juegoId: 1,
          setEdicion: "Base Set",
          idioma: "Español",
          graduada: false,
        },
        fotos: [
          { url: "https://cdn.test/frente.jpg", orden: 1, esReverso: false },
          { url: "https://cdn.test/reverso.jpg", orden: 2, esReverso: true },
        ],
        precio: 3500.5,
        modalidad: "Venta",
        metodosPago: ["Transferencia"],
        tipoEntrega: ["EnPersona"],
        costoEnvio: 0,
        ciudad: "Tegucigalpa",
      },
    });
  });

  it("en Trade envía precio null y sin métodos de pago", () => {
    const borrador = borradorCompleto();
    borrador.paso3 = { ...borrador.paso3, modalidad: "Trade", precio: "" };

    const res = construirNuevaPublicacion(borrador, catalogosReales());

    expect(res.ok && res.value.precio).toBeNull();
    expect(res.ok && res.value.metodosPago).toEqual([]);
  });

  it("con encomienda envía el costo de envío", () => {
    const borrador = borradorCompleto();
    borrador.paso3 = {
      ...borrador.paso3,
      tipoEntrega: ["EnPersona", "Encomienda"],
      costoEnvio: "150",
    };

    const res = construirNuevaPublicacion(borrador, catalogosReales());

    expect(res.ok && res.value.costoEnvio).toBe(150);
  });

  it("incluye las fotos opcionales subidas con su orden", () => {
    const borrador = borradorCompleto();
    borrador.fotos = {
      ...borrador.fotos,
      4: {
        estado: "subida",
        archivo: {
          uri: "x",
          nombre: "x",
          mimeType: "image/png",
          tamanoBytes: 1,
        },
        url: "https://cdn.test/detalle.png",
      },
    };

    const res = construirNuevaPublicacion(borrador, catalogosReales());

    expect(res.ok && res.value.fotos.map((f) => f.orden)).toEqual([1, 2, 4]);
  });

  it("arma el detalle de videojuego con plataforma, región y contenido", () => {
    const borrador = borradorCompleto();
    borrador.categoria = "videojuego";
    borrador.videojuego = {
      nombre: "Zelda",
      plataformaId: "7",
      regionId: "NTSC-U",
      contenidoId: "cib",
      condicionId: "CIB",
    };

    const res = construirNuevaPublicacion(borrador, catalogosReales());

    expect(res.ok && res.value.categoriaId).toBe(2);
    expect(res.ok && res.value.detalle).toEqual({
      tipo: "videojuego",
      plataformaId: 7,
      region: "NTSC-U",
      contenidoCaja: "Completo en caja (CIB)",
    });
  });

  it("falla con errores por paso si faltan fotos o datos", () => {
    const borrador = borradorCompleto();
    borrador.fotos = { ...borrador.fotos, 2: FOTO_VACIA };
    borrador.carta = { ...borrador.carta, nombre: "" };
    borrador.paso3 = { ...borrador.paso3, ciudad: "" };

    const res = construirNuevaPublicacion(borrador, catalogosReales());

    expect(res.ok).toBe(false);
    if (!res.ok && res.error.tipo === "validacion") {
      expect(res.error.errores.map((e) => e.paso).sort()).toEqual([1, 2, 3]);
    }
  });

  it("falla con «catalogo» si el id del juego no es numérico (catálogo de respaldo)", () => {
    const borrador = borradorCompleto();
    borrador.carta = { ...borrador.carta, juegoId: "pokemon" };

    const res = construirNuevaPublicacion(borrador, catalogosReales());

    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.tipo).toBe("catalogo");
  });

  it("falla con «catalogo» si no hay categoría del tipo requerido", () => {
    const res = construirNuevaPublicacion(borradorCompleto(), {
      ...catalogosReales(),
      categorias: [],
    });

    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.tipo).toBe("catalogo");
  });
});
