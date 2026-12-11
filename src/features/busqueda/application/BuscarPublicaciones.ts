import { fail, type Result } from "../../../core/result/Result";
import type { FiltrosBusqueda } from "../domain/entities/FiltrosBusqueda";
import type { PaginaResultados } from "../domain/entities/ResultadoBusqueda";
import type { BusquedaFallo } from "../domain/errors/BusquedaFallo";
import type { BusquedaRepository } from "../domain/repositories/BusquedaRepository";
import { validarFiltros } from "../domain/validation/reglasFiltros";
import {
  normalizarTexto,
  validarTextoBusqueda,
} from "../domain/validation/reglasBusqueda";

/** Caso de uso: busca publicaciones por texto y filtros. Un texto vacío lista las más recientes. */
export class BuscarPublicaciones {
  constructor(private readonly repository: BusquedaRepository) {}

  async ejecutar(
    filtros: FiltrosBusqueda,
  ): Promise<Result<PaginaResultados, BusquedaFallo>> {
    const texto = normalizarTexto(filtros.texto);
    const mensaje = validarTextoBusqueda(texto);
    if (mensaje) return fail({ tipo: "validacion", mensaje });
    const [errorFiltro] = Object.values(validarFiltros(filtros));
    if (errorFiltro) return fail({ tipo: "validacion", mensaje: errorFiltro });
    return this.repository.buscar({ ...filtros, texto });
  }
}
