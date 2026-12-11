import { fail, type Result } from "../../../core/result/Result";
import type { ArchivoFoto } from "../domain/entities/FotoPublicacion";
import type {
  FotoPublicacionRepository,
  SubidaFotoFallo,
} from "../domain/repositories/FotoPublicacionRepository";
import { validarArchivoFoto } from "../domain/validation/reglasPaso2";

/**
 * Caso de uso: valida la imagen en el cliente y la sube (SRP).
 * Evita enviar archivos que el backend rechazaría de todos modos.
 */
export class SubirFotoPublicacion {
  constructor(private readonly repository: FotoPublicacionRepository) {}

  async ejecutar(
    archivo: ArchivoFoto,
  ): Promise<Result<string, SubidaFotoFallo>> {
    const error = validarArchivoFoto(archivo);
    if (error) {
      return fail({ tipo: "rechazada", mensaje: error });
    }
    return this.repository.subir(archivo);
  }
}
