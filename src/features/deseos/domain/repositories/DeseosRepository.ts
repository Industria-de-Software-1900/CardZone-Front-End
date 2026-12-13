import type { Result } from "../../../../core/result/Result";
import type { PaginaDeseos } from "../entities/Deseo";
import type { DeseosFallo } from "../errors/DeseosFallo";

/** Puerto de la lista de deseos de la cuenta (DIP). */
export interface DeseosRepository {
  listar(
    pagina: number,
    tamanoPagina: number,
  ): Promise<Result<PaginaDeseos, DeseosFallo>>;
  /** Repetirlo no falla. */
  agregar(publicacionId: string): Promise<Result<void, DeseosFallo>>;
  /** Si no estaba, no falla. */
  quitar(publicacionId: string): Promise<Result<void, DeseosFallo>>;
}

/** Deseos que quedaron guardados solo en el teléfono, antes de existir la lista en la cuenta. */
export interface DeseosLocales {
  leer(): Promise<string[]>;
  guardar(ids: string[]): Promise<void>;
}
