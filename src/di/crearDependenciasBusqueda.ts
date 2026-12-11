import type { HttpClient } from "../core/http/HttpClient";
import { BuscarPublicaciones } from "../features/busqueda/application/BuscarPublicaciones";
import { HttpBusquedaRepository } from "../features/busqueda/infrastructure/HttpBusquedaRepository";
import type { DependenciasBusqueda } from "../features/busqueda/presentation/DependenciasBusqueda";

/** Raíz de composición (IoC) para la búsqueda de publicaciones. */
export function crearDependenciasBusqueda(
  http: HttpClient,
): DependenciasBusqueda {
  return {
    buscarPublicaciones: new BuscarPublicaciones(
      new HttpBusquedaRepository(http),
    ),
  };
}
