import type { Result } from "../../../../core/result/Result";
import type { FiltrosBusqueda } from "../entities/FiltrosBusqueda";
import type { OpcionesFiltro } from "../entities/OpcionesFiltro";
import type {
  DetallePublicacion,
  Pagina,
  SeccionPortada,
  TarjetaPublicacion,
} from "../entities/Publicacion";

export type ConsultaFallo = "red" | "servidor" | "no-encontrada";

/** Puerto de lectura de publicaciones (DIP). */
export interface PublicacionesRepository {
  obtenerPortada(): Promise<Result<SeccionPortada[], ConsultaFallo>>;
  buscar(
    filtros: FiltrosBusqueda,
    pagina: number,
    tamano: number,
  ): Promise<Result<Pagina<TarjetaPublicacion>, ConsultaFallo>>;
  obtenerDetalle(
    id: string,
  ): Promise<Result<DetallePublicacion, ConsultaFallo>>;
  obtenerSimilares(
    id: string,
  ): Promise<Result<TarjetaPublicacion[], ConsultaFallo>>;
  obtenerOpcionesFiltro(): Promise<Result<OpcionesFiltro, ConsultaFallo>>;
}

/** Puerto de la lista de deseos. */
export interface ListaDeseosRepository {
  contiene(publicacionId: string): Promise<boolean>;
  /** Agrega o quita; devuelve si quedó en la lista. */
  alternar(publicacionId: string): Promise<boolean>;
}
