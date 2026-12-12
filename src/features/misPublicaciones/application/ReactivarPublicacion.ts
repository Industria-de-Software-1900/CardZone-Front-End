import type { Result } from "../../../core/result/Result";
import type { MisPublicacionesFallo } from "../domain/errors/MisPublicacionesFallo";
import type { MisPublicacionesRepository } from "../domain/repositories/MisPublicacionesRepository";

export class ReactivarPublicacion {
  constructor(private readonly repository: MisPublicacionesRepository) {}

  ejecutar(id: string): Promise<Result<void, MisPublicacionesFallo>> {
    return this.repository.reactivar(id);
  }
}
