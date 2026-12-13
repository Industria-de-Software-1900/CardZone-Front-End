import type { Result } from "../../../../core/result/Result";
import type {
  AlertaBusqueda,
  NuevaAlerta,
  OpcionesAlerta,
} from "../entities/Alerta";
import type { AlertasFallo } from "../errors/AlertasFallo";

/** Puerto de las alertas de búsqueda de la cuenta (DIP). */
export interface AlertasRepository {
  listar(): Promise<Result<AlertaBusqueda[], AlertasFallo>>;
  crear(alerta: NuevaAlerta): Promise<Result<AlertaBusqueda, AlertasFallo>>;
  cambiarEstado(
    id: string,
    activa: boolean,
  ): Promise<Result<AlertaBusqueda, AlertasFallo>>;
  eliminar(id: string): Promise<Result<void, AlertasFallo>>;
}

/** Categorías y condiciones para armar una alerta. */
export interface OpcionesAlertaRepository {
  obtener(): Promise<Result<OpcionesAlerta, AlertasFallo>>;
}
