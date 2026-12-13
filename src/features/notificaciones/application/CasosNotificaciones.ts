import type { Result } from "../../../core/result/Result";
import type {
  PaginaNotificaciones,
  PreferenciaNotificacion,
} from "../domain/entities/Notificacion";
import type { NotificacionesFallo } from "../domain/errors/NotificacionesFallo";
import type { NotificacionesRepository } from "../domain/repositories/NotificacionesRepository";

/** Máximo que acepta el backend por página. */
export const TAMANO_PAGINA_NOTIFICACIONES = 20;

export class ListarNotificaciones {
  constructor(private readonly repository: NotificacionesRepository) {}
  ejecutar(
    pagina: number,
  ): Promise<Result<PaginaNotificaciones, NotificacionesFallo>> {
    return this.repository.listar(pagina, TAMANO_PAGINA_NOTIFICACIONES);
  }
}

export class ContarNoLeidas {
  constructor(private readonly repository: NotificacionesRepository) {}
  ejecutar(): Promise<Result<number, NotificacionesFallo>> {
    return this.repository.contarNoLeidas();
  }
}

export class MarcarNotificacionLeida {
  constructor(private readonly repository: NotificacionesRepository) {}
  ejecutar(id: string): Promise<Result<void, NotificacionesFallo>> {
    return this.repository.marcarLeida(id);
  }
}

export class LeerTodasNotificaciones {
  constructor(private readonly repository: NotificacionesRepository) {}
  ejecutar(): Promise<Result<void, NotificacionesFallo>> {
    return this.repository.leerTodas();
  }
}

export class ObtenerPreferenciasNotificacion {
  constructor(private readonly repository: NotificacionesRepository) {}
  ejecutar(): Promise<Result<PreferenciaNotificacion[], NotificacionesFallo>> {
    return this.repository.preferencias();
  }
}

export class ActualizarPreferenciasNotificacion {
  constructor(private readonly repository: NotificacionesRepository) {}
  ejecutar(
    cambios: PreferenciaNotificacion[],
  ): Promise<Result<PreferenciaNotificacion[], NotificacionesFallo>> {
    return this.repository.actualizarPreferencias(cambios);
  }
}
