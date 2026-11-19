import type { Result } from "../../../core/result/Result";
import type { Ciudad } from "../domain/entities/Ciudad";
import type {
  CiudadesFallo,
  CiudadRepository,
} from "../domain/repositories/CiudadRepository";

export class ListarCiudades {
  constructor(private readonly ciudadRepository: CiudadRepository) {}

  async ejecutar(): Promise<Result<Ciudad[], CiudadesFallo>> {
    return this.ciudadRepository.listar();
  }
}
