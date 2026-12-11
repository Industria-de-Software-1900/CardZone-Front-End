import {
  crearBorradorInicial,
  type BorradorPublicacion,
} from "../domain/entities/BorradorPublicacion";
import type { CatalogosPublicacion } from "../domain/entities/CatalogosPublicacion";
import type { ArchivoFoto } from "../domain/entities/FotoPublicacion";

const archivo: ArchivoFoto = {
  uri: "file:///f.jpg",
  nombre: "f.jpg",
  mimeType: "image/jpeg",
  tamanoBytes: 100,
};

/** Borrador de carta con los 3 pasos completos (venta por transferencia, en persona). */
export function borradorCompleto(): BorradorPublicacion {
  const base = crearBorradorInicial();
  return {
    ...base,
    categoria: "carta",
    carta: {
      nombre: "Charizard",
      juegoId: "1",
      setEdicion: "Base Set",
      idiomaId: "Español",
      condicionId: "NM",
      graduada: false,
    },
    fotos: {
      ...base.fotos,
      1: { estado: "subida", archivo, url: "https://cdn.test/frente.jpg" },
      2: { estado: "subida", archivo, url: "https://cdn.test/reverso.jpg" },
    },
    paso3: {
      modalidad: "Venta",
      precio: "3,500.50",
      metodosPago: ["Transferencia"],
      tipoEntrega: ["EnPersona"],
      ciudad: " Tegucigalpa ",
      costoEnvio: "",
      descripcion: "Impecable",
    },
  };
}

export function catalogosReales(): CatalogosPublicacion {
  return {
    categorias: [
      { id: 2, codigo: "videojuegos", tipo: "Videojuego", orden: 2 },
      { id: 1, codigo: "cartas-tcg", tipo: "Carta", orden: 1 },
      { id: 4, codigo: "otros", tipo: "Otro", orden: 4 },
    ],
    juegos: [{ id: "1", etiqueta: "Pokémon" }],
    idiomas: [{ id: "Español", etiqueta: "Español" }],
    condicionesCarta: [{ id: "NM", etiqueta: "Near Mint" }],
    condicionesVideojuego: [{ id: "CIB", etiqueta: "Completo en caja" }],
    plataformas: [{ id: "7", etiqueta: "Switch" }],
    regiones: [{ id: "NTSC-U", etiqueta: "NTSC-U" }],
    contenidos: [{ id: "cib", etiqueta: "Completo en caja (CIB)" }],
  };
}
