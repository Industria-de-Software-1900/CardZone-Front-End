import type { Result } from "../../../core/result/Result";
import type { ResumenVendedor } from "../domain/entities/ResumenVendedor";
import type { ResumenFallo } from "../domain/errors/ResumenFallo";
import type { ResumenVendedorRepository } from "../domain/repositories/ResumenVendedorRepository";

/** Caso de uso: ventas del mes, monto por cobrar y acciones pendientes del vendedor. */
export class ObtenerResumenVendedor {
  constructor(private readonly repository: ResumenVendedorRepository) {}

  ejecutar(): Promise<Result<ResumenVendedor, ResumenFallo>> {
    return this.repository.obtener();
  }
}
