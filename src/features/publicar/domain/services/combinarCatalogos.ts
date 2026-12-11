import type {
  CatalogosPublicacion,
  OpcionCatalogo,
} from "../entities/CatalogosPublicacion";

const conRespaldo = <
  T extends OpcionCatalogo | CatalogosPublicacion["categorias"][number],
>(
  recibidos: T[],
  respaldo: T[],
): T[] => (recibidos.length > 0 ? recibidos : respaldo);

/** Completa con el respaldo local las listas que el servidor no envió. */
export function combinarCatalogos(
  recibidos: CatalogosPublicacion,
  respaldo: CatalogosPublicacion,
): CatalogosPublicacion {
  return {
    categorias: conRespaldo(recibidos.categorias, respaldo.categorias),
    juegos: conRespaldo(recibidos.juegos, respaldo.juegos),
    idiomas: conRespaldo(recibidos.idiomas, respaldo.idiomas),
    condicionesCarta: conRespaldo(
      recibidos.condicionesCarta,
      respaldo.condicionesCarta,
    ),
    condicionesVideojuego: conRespaldo(
      recibidos.condicionesVideojuego,
      respaldo.condicionesVideojuego,
    ),
    plataformas: conRespaldo(recibidos.plataformas, respaldo.plataformas),
    regiones: conRespaldo(recibidos.regiones, respaldo.regiones),
    contenidos: conRespaldo(recibidos.contenidos, respaldo.contenidos),
  };
}
