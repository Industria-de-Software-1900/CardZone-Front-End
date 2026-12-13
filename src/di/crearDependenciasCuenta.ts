import type { HttpClient } from "../core/http/HttpClient";
import {
  ActualizarPerfil,
  CambiarFotoPerfil,
  ConfirmarCodigoVerificacion,
  ConsultarEstadoVerificacion,
  EnviarCodigoVerificacion,
  ObtenerPerfil,
  RestablecerContrasena,
  SolicitarRecuperacion,
} from "../features/cuenta/application/CasosCuenta";
import { HttpCuentaRepository } from "../features/cuenta/infrastructure/HttpCuentaRepository";
import type { DependenciasCuenta } from "../features/cuenta/presentation/DependenciasCuenta";
import type { Camara } from "../features/publicar/application/Camara";

/** Raíz de composición (IoC) para verificación, recuperación y perfil. */
export function crearDependenciasCuenta(
  http: HttpClient,
  camara: Camara,
): DependenciasCuenta {
  const repo = new HttpCuentaRepository(http);
  return {
    consultarEstado: new ConsultarEstadoVerificacion(repo),
    enviarCodigo: new EnviarCodigoVerificacion(repo),
    confirmarCodigo: new ConfirmarCodigoVerificacion(repo),
    solicitarRecuperacion: new SolicitarRecuperacion(repo),
    restablecerContrasena: new RestablecerContrasena(repo),
    obtenerPerfil: new ObtenerPerfil(repo),
    actualizarPerfil: new ActualizarPerfil(repo),
    cambiarFoto: new CambiarFotoPerfil(repo),
    camara,
  };
}
