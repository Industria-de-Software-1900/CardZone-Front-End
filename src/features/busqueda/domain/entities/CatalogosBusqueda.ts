export interface CategoriaBusqueda {
  id: number;
  nombre: string;
  /** `Carta`, `Videojuego` u `Otro`. */
  tipo: string;
}

export interface OpcionNumerica {
  id: number;
  nombre: string;
}

export interface CondicionBusqueda {
  codigo: string;
  nombre: string;
}

/** Opciones que alimentan el panel de filtros; vienen del backend, nunca escritas a mano. */
export interface CatalogosBusqueda {
  categorias: CategoriaBusqueda[];
  juegos: OpcionNumerica[];
  plataformas: OpcionNumerica[];
  condiciones: CondicionBusqueda[];
  ciudades: string[];
}
