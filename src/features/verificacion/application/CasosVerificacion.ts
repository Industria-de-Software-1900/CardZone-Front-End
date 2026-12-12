import { fail } from "../../../core/result/Result";
import {
  hayErroresReporte,
  validarReporte,
  type ReporteVerificacion,
  type SolicitudVerificacion,
} from "../domain/entities/SolicitudVerificacion";
import type { VerificacionRepository } from "../domain/repositories/VerificacionRepository";

export const TAMANO_PAGINA_VERIFICACIONES = 20;

/** Vendedor: pide verificar un anuncio propio. */
export class SolicitarVerificacion {
  constructor(private readonly repo: VerificacionRepository) {}
  ejecutar(publicacionId: string) {
    return this.repo.solicitar(publicacionId);
  }
}

/** Verificador: cola de solicitudes pendientes. */
export class ListarVerificacionesPendientes {
  constructor(private readonly repo: VerificacionRepository) {}
  ejecutar(pagina: number) {
    return this.repo.listarPendientes(pagina, TAMANO_PAGINA_VERIFICACIONES);
  }
}

export class ObtenerSolicitudVerificacion {
  constructor(private readonly repo: VerificacionRepository) {}
  ejecutar(id: string) {
    return this.repo.obtener(id);
  }
}

/** Valida en el cliente antes de enviar; normaliza el reporte. */
export class EnviarReporteVerificacion {
  constructor(private readonly repo: VerificacionRepository) {}
  async ejecutar(
    solicitud: SolicitudVerificacion,
    reporte: ReporteVerificacion,
  ) {
    const errores = validarReporte(reporte, solicitud.tipo);
    if (hayErroresReporte(errores)) {
      return fail({
        tipo: "rechazado" as const,
        mensaje: Object.values(errores).find(Boolean) ?? "Revisa el reporte.",
      });
    }
    return this.repo.enviarReporte(solicitud.id, {
      autentico: reporte.autentico,
      condicionVerificada: reporte.autentico
        ? reporte.condicionVerificada
        : null,
      observaciones: reporte.observaciones.trim(),
    });
  }
}
