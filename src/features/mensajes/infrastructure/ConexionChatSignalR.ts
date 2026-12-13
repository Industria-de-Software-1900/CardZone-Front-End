import type { HttpClient } from "../../../core/http/HttpClient";
import { fail, ok, type Result } from "../../../core/result/Result";
import type { ArchivoFoto } from "../../publicar/domain/entities/FotoPublicacion";
import type { EstadoConexion } from "../domain/entities/EstadoConexion";
import type { Mensaje } from "../domain/entities/Mensaje";
import type { MensajesFallo } from "../domain/errors/MensajesFallo";
import type { ConexionChat } from "../domain/repositories/ConexionChat";
import { falloDeEstado, falloDeExcepcion } from "./fallosHttp";
import { aMensaje } from "./mappers/mensajesMapper";
import { RUTA_CONVERSACIONES } from "./HttpConversacionesRepository";

/** Lo mínimo que se usa de `HubConnection`; permite probar con un hub falso. */
export interface HubLike {
  start(): Promise<void>;
  stop(): Promise<void>;
  invoke(metodo: string, ...args: unknown[]): Promise<unknown>;
  on(evento: string, escucha: (...args: unknown[]) => void): void;
  onreconnecting(escucha: () => void): void;
  onreconnected(escucha: () => void): void;
  onclose(escucha: () => void): void;
}

/** Nombres del contrato (`ConversacionesController` y `ChatHub` del backend). */
export const METODO_ENVIAR = "EnviarMensaje";
export const EVENTO_MENSAJE = "MensajeRecibido";
export const CAMPO_FOTO_MENSAJE = "archivo";
const TIMEOUT_FOTO_MS = 60_000;
const REINTENTO_MS = 5000;

export interface OpcionesConexion {
  crearHub: () => HubLike;
  http: HttpClient;
  obtenerMiId: () => Promise<string | null>;
  /** Espera entre intentos cuando la reconexión automática se rindió o el arranque falló. */
  reintentoMs?: number;
}

/**
 * Conexión en vivo con el hub de chat (SignalR). La reconexión automática la hace la librería
 * (`withAutomaticReconnect`); si agota sus intentos, o el primer arranque falla, esta clase
 * vuelve a intentar sola cada `reintentoMs` hasta que se llame `desconectar`.
 */
export class ConexionChatSignalR implements ConexionChat {
  private readonly hub: HubLike;
  private readonly escuchasMensaje = new Set<(m: Mensaje) => void>();
  private readonly escuchasEstado = new Set<(e: EstadoConexion) => void>();
  private actual: EstadoConexion = "desconectada";
  private iniciando: Promise<void> | null = null;
  private detenida = true;
  private temporizador: ReturnType<typeof setTimeout> | null = null;

  constructor(private readonly opciones: OpcionesConexion) {
    this.hub = opciones.crearHub();
    this.hub.on(EVENTO_MENSAJE, (dto) => {
      void this.opciones.obtenerMiId().then((miId) => {
        const mensaje = aMensaje(dto, miId);
        if (mensaje) this.escuchasMensaje.forEach((e) => e(mensaje));
      });
    });
    this.hub.onreconnecting(() => this.cambiar("reconectando"));
    this.hub.onreconnected(() => this.cambiar("conectada"));
    this.hub.onclose(() => {
      this.cambiar("desconectada");
      this.programarReintento();
    });
  }

  get estado(): EstadoConexion {
    return this.actual;
  }

  conectar(): Promise<void> {
    this.detenida = false;
    if (this.actual === "conectada" || this.actual === "reconectando") {
      return Promise.resolve();
    }
    if (this.iniciando) return this.iniciando;
    this.cambiar("conectando");
    this.iniciando = this.hub
      .start()
      .then(() => this.cambiar("conectada"))
      .catch(() => {
        this.cambiar("desconectada");
        this.programarReintento();
      })
      .finally(() => {
        this.iniciando = null;
      });
    return this.iniciando;
  }

  async desconectar(): Promise<void> {
    this.detenida = true;
    if (this.temporizador) clearTimeout(this.temporizador);
    this.temporizador = null;
    await this.hub.stop();
    this.cambiar("desconectada");
  }

  async enviarTexto(
    conversacionId: string,
    texto: string,
  ): Promise<Result<Mensaje, MensajesFallo>> {
    if (this.actual !== "conectada") return fail({ tipo: "red" });
    try {
      const dto = await this.hub.invoke(METODO_ENVIAR, conversacionId, texto);
      const mensaje = aMensaje(dto, await this.opciones.obtenerMiId());
      return mensaje ? ok(mensaje) : fail({ tipo: "servidor" });
    } catch (error) {
      const mensaje = mensajeDeHubException(error);
      return fail(
        mensaje ? { tipo: "invalido", mensaje } : { tipo: "servidor" },
      );
    }
  }

  async enviarFoto(
    conversacionId: string,
    archivo: ArchivoFoto,
  ): Promise<Result<Mensaje, MensajesFallo>> {
    try {
      const { status, data } = await this.opciones.http.send({
        method: "POST",
        path: `${RUTA_CONVERSACIONES}/${conversacionId}/mensajes/foto`,
        body: crearFormulario(archivo),
        timeoutMs: TIMEOUT_FOTO_MS,
      });
      if (status === 200 || status === 201) {
        const mensaje = aMensaje(data, await this.opciones.obtenerMiId());
        return mensaje ? ok(mensaje) : fail({ tipo: "servidor" });
      }
      return fail(falloDeEstado(status, data));
    } catch (error) {
      return fail(falloDeExcepcion(error));
    }
  }

  alRecibir(escucha: (mensaje: Mensaje) => void): () => void {
    this.escuchasMensaje.add(escucha);
    return () => this.escuchasMensaje.delete(escucha);
  }

  alCambiarEstado(escucha: (estado: EstadoConexion) => void): () => void {
    this.escuchasEstado.add(escucha);
    return () => this.escuchasEstado.delete(escucha);
  }

  private cambiar(estado: EstadoConexion) {
    if (this.actual === estado) return;
    this.actual = estado;
    this.escuchasEstado.forEach((e) => e(estado));
  }

  private programarReintento() {
    if (this.detenida || this.temporizador) return;
    this.temporizador = setTimeout(() => {
      this.temporizador = null;
      void this.conectar();
    }, this.opciones.reintentoMs ?? REINTENTO_MS);
  }
}

/**
 * El hub solo deja pasar el mensaje de las `HubException` (validaciones y reglas de negocio);
 * SignalR lo entrega como «...HubException: <mensaje>». Cualquier otro error devuelve null.
 */
export function mensajeDeHubException(error: unknown): string | null {
  const texto = error instanceof Error ? error.message : "";
  const marca = "HubException:";
  const i = texto.indexOf(marca);
  const mensaje = i >= 0 ? texto.slice(i + marca.length).trim() : "";
  return mensaje === "" ? null : mensaje;
}

function crearFormulario(archivo: ArchivoFoto): FormData {
  const formulario = new FormData();
  if (archivo.archivoWeb) {
    formulario.append(CAMPO_FOTO_MENSAJE, archivo.archivoWeb, archivo.nombre);
  } else {
    // En React Native, FormData acepta { uri, name, type } y lee el archivo del disco.
    formulario.append(CAMPO_FOTO_MENSAJE, {
      uri: archivo.uri,
      name: archivo.nombre,
      type: archivo.mimeType,
    } as unknown as Blob);
  }
  return formulario;
}
