import AsyncStorage from "@react-native-async-storage/async-storage";
import type { HttpClient } from "../core/http/HttpClient";
import type { ListarCiudades } from "../features/auth/application/ListarCiudades";
import {
  BuscarPublicaciones,
  ObtenerDetallePublicacion,
  ObtenerOpcionesFiltro,
  ObtenerPortada,
  ObtenerPublicacionesSimilares,
} from "../features/catalog/application/ConsultasPublicaciones";
import { HttpPublicacionesRepository } from "../features/catalog/infrastructure/HttpPublicacionesRepository";
import { ListaDeseosLocal } from "../features/catalog/infrastructure/ListaDeseosLocal";
import type { DependenciasCatalogo } from "../features/catalog/presentation/DependenciasCatalogo";

/** Raíz de composición (IoC) para portada, búsqueda y detalle. */
export function crearDependenciasCatalogo(
  http: HttpClient,
  listarCiudades: ListarCiudades,
): DependenciasCatalogo {
  const repo = new HttpPublicacionesRepository(http);
  return {
    obtenerPortada: new ObtenerPortada(repo),
    buscarPublicaciones: new BuscarPublicaciones(repo),
    obtenerDetalle: new ObtenerDetallePublicacion(repo),
    obtenerSimilares: new ObtenerPublicacionesSimilares(repo),
    obtenerOpcionesFiltro: new ObtenerOpcionesFiltro(repo),
    listarCiudades,
    listaDeseos: new ListaDeseosLocal(AsyncStorage),
  };
}
