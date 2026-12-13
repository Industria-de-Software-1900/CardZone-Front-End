import type { ArchivoLocal } from "../../../core/http/formulario";
import { fail } from "../../../core/result/Result";
import {
  type Canal,
  codigoCompleto,
  type EdicionPerfil,
  extraerCodigo,
  LONGITUD_CODIGO,
  type Restablecimiento,
  validarCorreo,
  validarEdicionPerfil,
  validarNuevaContrasena,
} from "../domain/Cuenta";
import type { CuentaRepository } from "../domain/CuentaRepository";

/** Casos de uso de la cuenta: validan en el cliente y delegan en el repositorio. */

export class ConsultarEstadoVerificacion {
  constructor(private readonly repo: CuentaRepository) {}
  ejecutar() {
    return this.repo.estadoVerificacion();
  }
}

export class EnviarCodigoVerificacion {
  constructor(private readonly repo: CuentaRepository) {}
  ejecutar(canal: Canal, telefono?: string) {
    return this.repo.enviarCodigo(canal, telefono?.trim() || undefined);
  }
}

export class ConfirmarCodigoVerificacion {
  constructor(private readonly repo: CuentaRepository) {}
  async ejecutar(canal: Canal, codigo: string) {
    const limpio = extraerCodigo(codigo);
    if (!codigoCompleto(limpio))
      return fail({
        tipo: "rechazado" as const,
        mensaje: `Ingresa los ${LONGITUD_CODIGO} dígitos del código.`,
      });
    return this.repo.confirmarCodigo(canal, limpio);
  }
}

export class SolicitarRecuperacion {
  constructor(private readonly repo: CuentaRepository) {}
  async ejecutar(correo: string) {
    const error = validarCorreo(correo);
    if (error) return fail({ tipo: "rechazado" as const, mensaje: error });
    return this.repo.solicitarRecuperacion(correo.trim());
  }
}

export class RestablecerContrasena {
  constructor(private readonly repo: CuentaRepository) {}
  async ejecutar(datos: Restablecimiento, confirmacion: string) {
    if (!datos.token || !datos.correo)
      return fail({
        tipo: "enlace-invalido" as const,
        mensaje: "El enlace está incompleto. Pide uno nuevo.",
      });
    const errores = validarNuevaContrasena(datos.nuevaContrasena, confirmacion);
    const error = errores.contrasena ?? errores.confirmacion;
    if (error) return fail({ tipo: "rechazado" as const, mensaje: error });
    return this.repo.restablecerContrasena(datos);
  }
}

export class ObtenerPerfil {
  constructor(private readonly repo: CuentaRepository) {}
  ejecutar(usuarioId: string) {
    return this.repo.obtenerPerfil(usuarioId);
  }
}

export class ActualizarPerfil {
  constructor(private readonly repo: CuentaRepository) {}
  async ejecutar(datos: EdicionPerfil) {
    const errores = validarEdicionPerfil(datos);
    const error = Object.values(errores)[0];
    if (error) return fail({ tipo: "rechazado" as const, mensaje: error });
    return this.repo.actualizarPerfil(datos);
  }
}

export class CambiarFotoPerfil {
  constructor(private readonly repo: CuentaRepository) {}
  ejecutar(archivo: ArchivoLocal) {
    return this.repo.subirFoto(archivo);
  }
}
