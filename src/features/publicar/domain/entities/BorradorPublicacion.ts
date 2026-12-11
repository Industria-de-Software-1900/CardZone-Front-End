import type { CategoriaArticulo } from "./CatalogosPublicacion";

export interface DatosCartaPaso1 {
  nombre: string;
  juegoId: string | null;
  setEdicion: string;
  idiomaId: string | null;
  condicionId: string | null;
  graduada: boolean | null;
}

export interface DatosVideojuegoPaso1 {
  nombre: string;
  plataformaId: string | null;
  regionId: string | null;
  contenidoId: string | null;
  condicionId: string | null;
}

export interface BorradorPublicacion {
  categoria: CategoriaArticulo;
  carta: DatosCartaPaso1;
  videojuego: DatosVideojuegoPaso1;
}

export const crearDatosCartaInicial = (): DatosCartaPaso1 => ({
  nombre: "",
  juegoId: null,
  setEdicion: "",
  idiomaId: null,
  condicionId: null,
  graduada: null,
});

export const crearDatosVideojuegoInicial = (): DatosVideojuegoPaso1 => ({
  nombre: "",
  plataformaId: null,
  regionId: null,
  contenidoId: null,
  condicionId: null,
});

export const crearBorradorInicial = (): BorradorPublicacion => ({
  categoria: "carta",
  carta: crearDatosCartaInicial(),
  videojuego: crearDatosVideojuegoInicial(),
});
