import type { Result } from "../../../../core/result/Result";
import type { AnuncioPortada, CategoriaPortada } from "../entities/Portada";
import type { PortadaFallo } from "../errors/PortadaFallo";

/** Puerto de acceso a los datos de la portada (DIP). */
export interface PortadaRepository {
  obtenerCategorias(): Promise<Result<CategoriaPortada[], PortadaFallo>>;
  /** Anuncios más recientes de una categoría. */
  obtenerRecientes(
    categoriaId: number,
    limite: number,
  ): Promise<Result<AnuncioPortada[], PortadaFallo>>;
}
