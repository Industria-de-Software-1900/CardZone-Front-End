import type { HttpClient } from "../core/http/HttpClient";
import { EliminarPublicacion } from "../features/misPublicaciones/application/EliminarPublicacion";
import { ListarMisPublicaciones } from "../features/misPublicaciones/application/ListarMisPublicaciones";
import { PausarPublicacion } from "../features/misPublicaciones/application/PausarPublicacion";
import { ReactivarPublicacion } from "../features/misPublicaciones/application/ReactivarPublicacion";
import { HttpMisPublicacionesRepository } from "../features/misPublicaciones/infrastructure/HttpMisPublicacionesRepository";
import type { DependenciasMisPublicaciones } from "../features/misPublicaciones/presentation/DependenciasMisPublicaciones";

/** Raíz de composición (IoC) para «Mis publicaciones». */
export function crearDependenciasMisPublicaciones(
  http: HttpClient,
): DependenciasMisPublicaciones {
  const repository = new HttpMisPublicacionesRepository(http);
  return {
    listar: new ListarMisPublicaciones(repository),
    pausar: new PausarPublicacion(repository),
    reactivar: new ReactivarPublicacion(repository),
    eliminar: new EliminarPublicacion(repository),
  };
}
