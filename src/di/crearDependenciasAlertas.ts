import type { HttpClient } from "../core/http/HttpClient";
import {
  CambiarEstadoAlerta,
  CrearAlerta,
  EliminarAlerta,
  ListarAlertas,
  ObtenerOpcionesAlerta,
} from "../features/alertas/application/CasosAlertas";
import {
  HttpAlertasRepository,
  HttpOpcionesAlertaRepository,
} from "../features/alertas/infrastructure/HttpAlertasRepository";
import type { DependenciasAlertas } from "../features/alertas/presentation/DependenciasAlertas";

/** Raíz de composición (IoC) para las alertas de búsqueda. */
export function crearDependenciasAlertas(
  http: HttpClient,
): DependenciasAlertas {
  const repository = new HttpAlertasRepository(http);
  return {
    listar: new ListarAlertas(repository),
    crear: new CrearAlerta(repository),
    cambiarEstado: new CambiarEstadoAlerta(repository),
    eliminar: new EliminarAlerta(repository),
    obtenerOpciones: new ObtenerOpcionesAlerta(
      new HttpOpcionesAlertaRepository(http),
    ),
  };
}
