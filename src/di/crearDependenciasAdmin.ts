import type { HttpClient } from "../core/http/HttpClient";
import {
  ActualizarPrecio,
  ListarPrecios,
  ObtenerNombresAdministradores,
} from "../features/admin/application/CasosPrecios";
import { HttpPreciosRepository } from "../features/admin/infrastructure/HttpPreciosRepository";
import type { DependenciasAdmin } from "../features/admin/presentation/DependenciasAdmin";

/** Raíz de composición (IoC) del panel de administración. */
export function crearDependenciasAdmin(http: HttpClient): DependenciasAdmin {
  const repo = new HttpPreciosRepository(http);
  return {
    listarPrecios: new ListarPrecios(repo),
    actualizarPrecio: new ActualizarPrecio(repo),
    nombresAdministradores: new ObtenerNombresAdministradores(repo),
  };
}
