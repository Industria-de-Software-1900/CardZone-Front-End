import type { Result } from "../../../../core/result/Result";
import type { ArchivoFoto } from "../../../publicar/domain/entities/FotoPublicacion";
import type { EstadoConexion } from "../entities/EstadoConexion";
import type { Mensaje } from "../entities/Mensaje";
import type { MensajesFallo } from "../errors/MensajesFallo";

/**
 * Puerto de la conexión en vivo (SignalR). La presentación no conoce la librería:
 * así se prueba con una conexión falsa y se cambia el transporte sin tocar pantallas.
 * La implementación real se reconecta sola y avisa con `alCambiarEstado`.
 */
export interface ConexionChat {
  readonly estado: EstadoConexion;
  conectar(): Promise<void>;
  desconectar(): Promise<void>;
  enviarTexto(
    conversacionId: string,
    texto: string,
  ): Promise<Result<Mensaje, MensajesFallo>>;
  enviarFoto(
    conversacionId: string,
    archivo: ArchivoFoto,
  ): Promise<Result<Mensaje, MensajesFallo>>;
  /** Mensajes que llegan en vivo (de cualquier conversación). Devuelve cómo cancelar. */
  alRecibir(escucha: (mensaje: Mensaje) => void): () => void;
  alCambiarEstado(escucha: (estado: EstadoConexion) => void): () => void;
}
