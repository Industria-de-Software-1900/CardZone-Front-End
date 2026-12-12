import type { HttpClient } from "../core/http/HttpClient";
import { ObtenerResumenVendedor } from "../features/vendedor/application/ObtenerResumenVendedor";
import { HttpResumenVendedorRepository } from "../features/vendedor/infrastructure/HttpResumenVendedorRepository";
import type { DependenciasVendedor } from "../features/vendedor/presentation/DependenciasVendedor";

/** Raíz de composición (IoC) para el panel del vendedor. */
export function crearDependenciasVendedor(
  http: HttpClient,
): DependenciasVendedor {
  return {
    obtenerResumen: new ObtenerResumenVendedor(
      new HttpResumenVendedorRepository(http),
    ),
  };
}
