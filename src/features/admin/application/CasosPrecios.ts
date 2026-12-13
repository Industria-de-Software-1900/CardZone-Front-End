import { ok } from "../../../core/result/Result";
import type { CambioPrecio } from "../domain/Precio";
import type { PreciosRepository } from "../domain/PreciosRepository";

export class ListarPrecios {
  constructor(private readonly repo: PreciosRepository) {}
  ejecutar() {
    return this.repo.listar();
  }
}

export class ActualizarPrecio {
  constructor(private readonly repo: PreciosRepository) {}
  ejecutar(cambio: CambioPrecio) {
    return this.repo.actualizar(cambio);
  }
}

/** Nombres para "quién lo cambió". Si no se pueden leer, el historial sigue funcionando. */
export class ObtenerNombresAdministradores {
  constructor(private readonly repo: PreciosRepository) {}
  async ejecutar() {
    const r = await this.repo.nombresAdministradores();
    return r.ok ? r : ok<Record<string, string>>({});
  }
}
