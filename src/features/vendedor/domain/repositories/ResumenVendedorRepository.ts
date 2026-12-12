import type { Result } from "../../../../core/result/Result";
import type { ResumenVendedor } from "../entities/ResumenVendedor";
import type { ResumenFallo } from "../errors/ResumenFallo";

/** Puerto de acceso al resumen del panel del vendedor (DIP). */
export interface ResumenVendedorRepository {
  obtener(): Promise<Result<ResumenVendedor, ResumenFallo>>;
}
