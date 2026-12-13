import type { ArchivoLocal } from "../../../core/http/formulario";
import type { Result } from "../../../core/result/Result";
import type {
  Canal,
  CodigoEnviado,
  CuentaFallo,
  EdicionPerfil,
  EstadoContacto,
  PerfilPublico,
  Restablecimiento,
} from "./Cuenta";

export type ResultadoCuenta<T> = Promise<Result<T, CuentaFallo>>;

/** Verificación de contacto, recuperación de contraseña y perfil del usuario. */
export interface CuentaRepository {
  estadoVerificacion(): ResultadoCuenta<EstadoContacto>;
  enviarCodigo(canal: Canal, telefono?: string): ResultadoCuenta<CodigoEnviado>;
  /** Devuelve el estado actualizado tras confirmar (sin datos enmascarados). */
  confirmarCodigo(
    canal: Canal,
    codigo: string,
  ): ResultadoCuenta<Omit<EstadoContacto, "correo" | "telefono">>;
  solicitarRecuperacion(correo: string): ResultadoCuenta<void>;
  restablecerContrasena(datos: Restablecimiento): ResultadoCuenta<void>;
  obtenerPerfil(usuarioId: string): ResultadoCuenta<PerfilPublico>;
  actualizarPerfil(datos: EdicionPerfil): ResultadoCuenta<PerfilPublico>;
  /** Devuelve la URL de la nueva foto. */
  subirFoto(archivo: ArchivoLocal): ResultadoCuenta<string>;
}
