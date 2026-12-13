import type { HttpClient } from "../core/http/HttpClient";
import {
  CalificarPedido,
  ListarResenas,
} from "../features/resenas/application/CasosResenas";
import { HttpResenasRepository } from "../features/resenas/infrastructure/HttpResenasRepository";
import type { DependenciasResenas } from "../features/resenas/presentation/DependenciasResenas";

/** Raíz de composición (IoC) de calificaciones y reseñas. */
export function crearDependenciasResenas(
  http: HttpClient,
): DependenciasResenas {
  const repo = new HttpResenasRepository(http);
  return {
    calificarPedido: new CalificarPedido(repo),
    listarResenas: new ListarResenas(repo),
  };
}
