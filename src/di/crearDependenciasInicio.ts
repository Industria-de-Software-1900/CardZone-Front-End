import type { HttpClient } from "../core/http/HttpClient";
import { ObtenerPortada } from "../features/inicio/application/ObtenerPortada";
import { HttpPortadaRepository } from "../features/inicio/infrastructure/HttpPortadaRepository";
import type { DependenciasInicio } from "../features/inicio/presentation/DependenciasInicio";

/** Raíz de composición (IoC) para la portada. */
export function crearDependenciasInicio(http: HttpClient): DependenciasInicio {
  return {
    obtenerPortada: new ObtenerPortada(new HttpPortadaRepository(http)),
  };
}
