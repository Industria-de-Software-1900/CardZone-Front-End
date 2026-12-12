import type { HttpClient } from "../core/http/HttpClient";
import {
  ConfirmarComprobante,
  ObtenerPagoPedido,
  RechazarComprobante,
  SubirComprobante,
} from "../features/pagos/application/CasosPago";
import { ExpoSelectorComprobante } from "../features/pagos/infrastructure/ExpoSelectorComprobante";
import { HttpPagosRepository } from "../features/pagos/infrastructure/HttpPagosRepository";
import type { DependenciasPagos } from "../features/pagos/presentation/DependenciasPagos";
import { ExpoCamara } from "../features/publicar/infrastructure/camara/ExpoCamara";

/** Raíz de composición (IoC) del pago por transferencia. */
export function crearDependenciasPagos(http: HttpClient): DependenciasPagos {
  const repo = new HttpPagosRepository(http);
  return {
    obtenerPago: new ObtenerPagoPedido(repo),
    subirComprobante: new SubirComprobante(repo),
    confirmarComprobante: new ConfirmarComprobante(repo),
    rechazarComprobante: new RechazarComprobante(repo),
    selector: new ExpoSelectorComprobante(new ExpoCamara()),
  };
}
