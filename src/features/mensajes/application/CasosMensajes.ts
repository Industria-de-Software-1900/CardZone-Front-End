import { fail, type Result } from "../../../core/result/Result";
import type { ArchivoFoto } from "../../publicar/domain/entities/FotoPublicacion";
import { validarArchivoFoto } from "../../publicar/domain/validation/reglasPaso2";
import type {
  Conversacion,
  ResumenConversacion,
} from "../domain/entities/Conversacion";
import type { Mensaje } from "../domain/entities/Mensaje";
import type { MensajesFallo } from "../domain/errors/MensajesFallo";
import type { ConexionChat } from "../domain/repositories/ConexionChat";
import type { ConversacionesRepository } from "../domain/repositories/ConversacionesRepository";
import { validarTextoMensaje } from "../domain/validation/reglasMensaje";

export class ListarConversaciones {
  constructor(private readonly repository: ConversacionesRepository) {}
  ejecutar(): Promise<Result<ResumenConversacion[], MensajesFallo>> {
    return this.repository.listar();
  }
}

export class AbrirConversacionDeAnuncio {
  constructor(private readonly repository: ConversacionesRepository) {}
  ejecutar(anuncioId: string) {
    return this.repository.abrirDeAnuncio(anuncioId);
  }
}

export class CargarConversacion {
  constructor(private readonly repository: ConversacionesRepository) {}

  /** Cabecera, historial y marca de leída, en una sola operación. */
  async ejecutar(
    id: string,
  ): Promise<
    Result<{ conversacion: Conversacion; mensajes: Mensaje[] }, MensajesFallo>
  > {
    const [conversacion, mensajes] = await Promise.all([
      this.repository.obtener(id),
      this.repository.historial(id),
    ]);
    if (!conversacion.ok) return conversacion;
    if (!mensajes.ok) return mensajes;
    void this.repository.marcarLeida(id);
    return {
      ok: true,
      value: { conversacion: conversacion.value, mensajes: mensajes.value },
    };
  }
}

export class MarcarConversacionLeida {
  constructor(private readonly repository: ConversacionesRepository) {}
  ejecutar(id: string) {
    return this.repository.marcarLeida(id);
  }
}

export class EnviarMensajeTexto {
  constructor(private readonly conexion: ConexionChat) {}

  async ejecutar(
    conversacionId: string,
    texto: string,
  ): Promise<Result<Mensaje, MensajesFallo>> {
    const validado = validarTextoMensaje(texto);
    if (!validado.ok) {
      return fail({ tipo: "invalido", mensaje: validado.mensaje });
    }
    return this.conexion.enviarTexto(conversacionId, validado.texto);
  }
}

export class EnviarMensajeFoto {
  constructor(private readonly conexion: ConexionChat) {}

  async ejecutar(
    conversacionId: string,
    archivo: ArchivoFoto,
  ): Promise<Result<Mensaje, MensajesFallo>> {
    const error = validarArchivoFoto(archivo);
    if (error) return fail({ tipo: "invalido", mensaje: error });
    return this.conexion.enviarFoto(conversacionId, archivo);
  }
}
