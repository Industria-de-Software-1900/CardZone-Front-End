import type { Result } from "../../../../core/result/Result";
import type {
  Conversacion,
  ResumenConversacion,
} from "../entities/Conversacion";
import type { Mensaje } from "../entities/Mensaje";
import type { MensajesFallo } from "../errors/MensajesFallo";

/** Puerto de acceso a las conversaciones (REST del backend HU-07.1). */
export interface ConversacionesRepository {
  listar(): Promise<Result<ResumenConversacion[], MensajesFallo>>;
  obtener(id: string): Promise<Result<Conversacion, MensajesFallo>>;
  /** Historial ordenado del más antiguo al más reciente. */
  historial(id: string): Promise<Result<Mensaje[], MensajesFallo>>;
  /** Abre la conversación del comprador con el vendedor de ese anuncio, o la crea. */
  abrirDeAnuncio(
    anuncioId: string,
  ): Promise<Result<{ id: string }, MensajesFallo>>;
  marcarLeida(id: string): Promise<Result<true, MensajesFallo>>;
}
