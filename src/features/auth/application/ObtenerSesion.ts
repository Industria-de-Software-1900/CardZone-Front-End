import type { SesionAutenticada } from "../domain/entities/Login";
import type { SesionStorageRepository } from "../domain/repositories/SesionStorageRepository";

export class ObtenerSesion {
  constructor(private readonly sesionStorage: SesionStorageRepository) {}

  async ejecutar(): Promise<SesionAutenticada | null> {
    return this.sesionStorage.obtener();
  }
}
