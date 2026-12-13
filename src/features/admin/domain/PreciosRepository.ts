import type { Result } from "../../../core/result/Result";
import type { CambioPrecio, PrecioConfigurable, PrecioFallo } from "./Precio";

export interface PreciosRepository {
  listar(): Promise<Result<PrecioConfigurable[], PrecioFallo>>;
  /** Devuelve si el nuevo precio quedó programado (fecha futura). */
  actualizar(
    cambio: CambioPrecio,
  ): Promise<Result<{ programado: boolean }, PrecioFallo>>;
  /** Id → nombre de usuario de los administradores, para el historial. */
  nombresAdministradores(): Promise<
    Result<Record<string, string>, PrecioFallo>
  >;
}
