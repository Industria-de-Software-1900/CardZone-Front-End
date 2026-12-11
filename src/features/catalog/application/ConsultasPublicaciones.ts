import type { Result } from "../../../core/result/Result";
import type { FiltrosBusqueda } from "../domain/entities/FiltrosBusqueda";
import type { OpcionesFiltro } from "../domain/entities/OpcionesFiltro";
import type {
  DetallePublicacion,
  Pagina,
  SeccionPortada,
  TarjetaPublicacion,
} from "../domain/entities/Publicacion";
import type {
  ConsultaFallo,
  PublicacionesRepository,
} from "../domain/repositories/PublicacionesRepository";

/** Casos de uso de lectura (uno por clase, SRP). */
export class ObtenerPortada {
  constructor(private readonly repo: PublicacionesRepository) {}
  ejecutar(): Promise<Result<SeccionPortada[], ConsultaFallo>> {
    return this.repo.obtenerPortada();
  }
}

export const TAMANO_PAGINA_BUSQUEDA = 20;

export class BuscarPublicaciones {
  constructor(private readonly repo: PublicacionesRepository) {}
  ejecutar(
    filtros: FiltrosBusqueda,
    pagina: number,
  ): Promise<Result<Pagina<TarjetaPublicacion>, ConsultaFallo>> {
    return this.repo.buscar(filtros, pagina, TAMANO_PAGINA_BUSQUEDA);
  }
}

export class ObtenerDetallePublicacion {
  constructor(private readonly repo: PublicacionesRepository) {}
  ejecutar(id: string): Promise<Result<DetallePublicacion, ConsultaFallo>> {
    return this.repo.obtenerDetalle(id);
  }
}

export class ObtenerPublicacionesSimilares {
  constructor(private readonly repo: PublicacionesRepository) {}
  ejecutar(id: string): Promise<Result<TarjetaPublicacion[], ConsultaFallo>> {
    return this.repo.obtenerSimilares(id);
  }
}

export class ObtenerOpcionesFiltro {
  constructor(private readonly repo: PublicacionesRepository) {}
  ejecutar(): Promise<Result<OpcionesFiltro, ConsultaFallo>> {
    return this.repo.obtenerOpcionesFiltro();
  }
}
