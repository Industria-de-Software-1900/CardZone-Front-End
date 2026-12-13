import {
  type HttpClient,
  type HttpRequest,
  NetworkError,
} from "../../../core/http/HttpClient";
import {
  formularioConArchivo,
  type ArchivoLocal,
} from "../../../core/http/formulario";
import { mensajeDelServidor } from "../../../core/http/problemDetails";
import { fail, ok } from "../../../core/result/Result";
import type {
  Canal,
  CuentaFallo,
  EdicionPerfil,
  Restablecimiento,
} from "../domain/Cuenta";
import type {
  CuentaRepository,
  ResultadoCuenta,
} from "../domain/CuentaRepository";
import {
  aCodigoEnviado,
  aConfirmacion,
  aEstadoContacto,
  aPerfilPublico,
} from "./cuentaMapper";

/** Contrato de [BE] HU-01.3, HU-01.4 y HU-01.5. */
export const RUTAS_CUENTA = {
  estado: "/api/v1/verificacion/estado",
  enviar: (canal: Canal) => `/api/v1/verificacion/${canal}/enviar`,
  confirmar: (canal: Canal) => `/api/v1/verificacion/${canal}/confirmar`,
  recuperar: "/api/v1/auth/recuperar",
  restablecer: "/api/v1/auth/restablecer",
  perfil: (id: string) => `/api/v1/usuarios/${encodeURIComponent(id)}/perfil`,
  miPerfil: "/api/v1/usuarios/me",
  miFoto: "/api/v1/usuarios/me/foto",
} as const;

const TIMEOUT_FOTO_MS = 60_000;
const PATRON_ENLACE = /token|enlace|expir|inv[aá]lid/i;

export class HttpCuentaRepository implements CuentaRepository {
  constructor(private readonly http: HttpClient) {}

  estadoVerificacion() {
    return this.pedir({ method: "GET", path: RUTAS_CUENTA.estado }, (d) =>
      aEstadoContacto(d),
    );
  }

  enviarCodigo(canal: Canal, telefono?: string) {
    return this.pedir(
      {
        method: "POST",
        path: RUTAS_CUENTA.enviar(canal),
        body: telefono ? { telefono } : {},
      },
      (d) => aCodigoEnviado(d, canal),
    );
  }

  confirmarCodigo(canal: Canal, codigo: string) {
    return this.pedir(
      { method: "POST", path: RUTAS_CUENTA.confirmar(canal), body: { codigo } },
      (d) => aConfirmacion(d),
    );
  }

  solicitarRecuperacion(correo: string) {
    return this.pedir(
      { method: "POST", path: RUTAS_CUENTA.recuperar, body: { correo } },
      () => undefined,
    );
  }

  restablecerContrasena(datos: Restablecimiento) {
    return this.pedir(
      { method: "POST", path: RUTAS_CUENTA.restablecer, body: datos },
      () => undefined,
      (status, data) => {
        // Token vencido o alterado: 400 de regla de negocio, sin `errors` de validación.
        const mensaje = mensajeDelServidor(data);
        const esValidacion =
          typeof data === "object" && data !== null && "errors" in data;
        return status === 400 &&
          !esValidacion &&
          (!mensaje || PATRON_ENLACE.test(mensaje))
          ? {
              tipo: "enlace-invalido",
              mensaje: "El enlace venció o ya no es válido. Pide uno nuevo.",
            }
          : null;
      },
    );
  }

  obtenerPerfil(usuarioId: string) {
    return this.pedir(
      { method: "GET", path: RUTAS_CUENTA.perfil(usuarioId) },
      (d) => aPerfilPublico(d),
    );
  }

  actualizarPerfil(datos: EdicionPerfil) {
    return this.pedir(
      {
        method: "PUT",
        path: RUTAS_CUENTA.miPerfil,
        body: {
          nombreUsuario: datos.nombreUsuario.trim(),
          ciudad: datos.ciudad.trim(),
          descripcion: datos.descripcion.trim() || null,
        },
      },
      (d) => aPerfilPublico(d),
    );
  }

  subirFoto(archivo: ArchivoLocal) {
    return this.pedir(
      {
        method: "POST",
        path: RUTAS_CUENTA.miFoto,
        body: formularioConArchivo("archivo", archivo),
        timeoutMs: TIMEOUT_FOTO_MS,
      },
      (d) => {
        const o = (d ?? {}) as Record<string, unknown>;
        const url = o.fotoUrl ?? o.FotoUrl;
        return typeof url === "string" && url ? url : null;
      },
    );
  }

  /** Envía la petición y traduce el status a Result; `mapear` devuelve null si la respuesta no sirve. */
  private async pedir<T>(
    request: HttpRequest,
    mapear: (data: unknown) => T | null,
    especial?: (status: number, data: unknown) => CuentaFallo | null,
  ): ResultadoCuenta<T> {
    try {
      const { status, data } = await this.http.send(request);
      if (status >= 200 && status < 300) {
        const valor = mapear(data);
        return valor === null ? fail({ tipo: "servidor" }) : ok(valor);
      }
      return fail(especial?.(status, data) ?? falloPorStatus(status, data));
    } catch (error) {
      return fail(
        error instanceof NetworkError ? { tipo: "red" } : { tipo: "servidor" },
      );
    }
  }
}

function falloPorStatus(status: number, data: unknown): CuentaFallo {
  const mensaje = mensajeDelServidor(data);
  if (status === 401) return { tipo: "sesion" };
  if (status === 404) return { tipo: "no-encontrado" };
  if (status === 429) {
    const o = (data ?? {}) as Record<string, unknown>;
    const s = o.segundosRestantes;
    return {
      tipo: "espera",
      mensaje: mensaje ?? "Espera un momento antes de pedir otro código.",
      segundos: typeof s === "number" ? s : null,
    };
  }
  if ([400, 403, 413, 415, 422].includes(status))
    return {
      tipo: "rechazado",
      mensaje: mensaje ?? "No se pudo completar la solicitud.",
    };
  return { tipo: "servidor" };
}
