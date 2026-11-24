import type { SesionStorageRepository } from "../domain/repositories/SesionStorageRepository";

export class CerrarSesion {
  constructor(private readonly sesionStorage: SesionStorageRepository) {}

  async ejecutar(): Promise<void> {
    await this.sesionStorage.limpiar();
  }
}
