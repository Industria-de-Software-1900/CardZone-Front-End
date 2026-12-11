import { fail, ok, type Result } from "../../../core/result/Result";
import {
  ANUNCIOS_POR_SECCION,
  type SeccionPortada,
} from "../domain/entities/Portada";
import type { PortadaFallo } from "../domain/errors/PortadaFallo";
import type { PortadaRepository } from "../domain/repositories/PortadaRepository";

/**
 * Caso de uso: arma la portada. Falla solo si no hay categorías; si los anuncios de una
 * categoría no cargan, esa sección queda marcada con `fallo` y las demás se muestran.
 */
export class ObtenerPortada {
  constructor(private readonly repository: PortadaRepository) {}

  async ejecutar(): Promise<Result<SeccionPortada[], PortadaFallo>> {
    const categorias = await this.repository.obtenerCategorias();
    if (!categorias.ok) return fail(categorias.error);

    const secciones = await Promise.all(
      categorias.value.map(async (categoria): Promise<SeccionPortada> => {
        const recientes = await this.repository.obtenerRecientes(
          categoria.id,
          ANUNCIOS_POR_SECCION,
        );
        return recientes.ok
          ? { categoria, anuncios: recientes.value, fallo: false }
          : { categoria, anuncios: [], fallo: true };
      }),
    );
    return ok(secciones);
  }
}
