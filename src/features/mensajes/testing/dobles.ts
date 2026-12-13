import { fail, ok, type Result } from "../../../core/result/Result";
import type { ArchivoFoto } from "../../publicar/domain/entities/FotoPublicacion";
import type {
  Conversacion,
  ResumenConversacion,
} from "../domain/entities/Conversacion";
import type { EstadoConexion } from "../domain/entities/EstadoConexion";
import type { Mensaje } from "../domain/entities/Mensaje";
import type { MensajesFallo } from "../domain/errors/MensajesFallo";
import type { ConexionChat } from "../domain/repositories/ConexionChat";
import type { ConversacionesRepository } from "../domain/repositories/ConversacionesRepository";

/** Dobles de prueba (solo para tests): no se usan en la app. */
export const CONVERSACION: Conversacion = {
  id: "c1",
  anuncio: {
    id: "a1",
    titulo: "Charizard Base Set",
    fotoUrl: null,
    precio: 1200,
  },
  interlocutor: { id: "v1", nombre: "cartas_hn" },
  bloqueo: "ninguno",
};

export const mensaje = (
  id: string,
  esMio: boolean,
  texto: string | null,
  enviadoEn = "2026-12-12T10:00:00.000Z",
  conversacionId = "c1",
): Mensaje => ({
  id,
  conversacionId,
  esMio,
  texto,
  fotoUrl: null,
  ofertaId: null,
  marcadoRiesgo: false,
  enviadoEn,
  estado: "enviado",
});

export class ConversacionesFalso implements ConversacionesRepository {
  leidas: string[] = [];
  constructor(
    public mensajes: Mensaje[] = [],
    public resumenes: ResumenConversacion[] = [],
  ) {}
  async listar(): Promise<Result<ResumenConversacion[], MensajesFallo>> {
    return ok(this.resumenes);
  }
  async obtener(): Promise<Result<Conversacion, MensajesFallo>> {
    return ok(CONVERSACION);
  }
  async historial(): Promise<Result<Mensaje[], MensajesFallo>> {
    return ok(this.mensajes);
  }
  async abrirDeAnuncio(): Promise<Result<{ id: string }, MensajesFallo>> {
    return ok({ id: CONVERSACION.id });
  }
  async marcarLeida(id: string): Promise<Result<true, MensajesFallo>> {
    this.leidas.push(id);
    return ok(true);
  }
}

export class ConexionChatFalsa implements ConexionChat {
  estado: EstadoConexion = "conectada";
  enviados: string[] = [];
  private mensajes = new Set<(m: Mensaje) => void>();
  private estados = new Set<(e: EstadoConexion) => void>();

  async conectar() {}
  async desconectar() {}
  async enviarTexto(
    conversacionId: string,
    texto: string,
  ): Promise<Result<Mensaje, MensajesFallo>> {
    if (this.estado !== "conectada") return fail({ tipo: "red" });
    this.enviados.push(texto);
    return ok(
      mensaje(
        `n${this.enviados.length}`,
        true,
        texto,
        "2026-12-12T11:00:00.000Z",
        conversacionId,
      ),
    );
  }
  async enviarFoto(
    conversacionId: string,
    archivo: ArchivoFoto,
  ): Promise<Result<Mensaje, MensajesFallo>> {
    return ok({
      ...mensaje(
        "foto1",
        true,
        null,
        "2026-12-12T11:00:00.000Z",
        conversacionId,
      ),
      fotoUrl: archivo.uri,
    });
  }
  alRecibir(escucha: (m: Mensaje) => void) {
    this.mensajes.add(escucha);
    return () => this.mensajes.delete(escucha);
  }
  alCambiarEstado(escucha: (e: EstadoConexion) => void) {
    this.estados.add(escucha);
    return () => this.estados.delete(escucha);
  }
  /** Simula un mensaje que llega por el hub. */
  llega(m: Mensaje) {
    this.mensajes.forEach((e) => e(m));
  }
  cambiarEstado(estado: EstadoConexion) {
    this.estado = estado;
    this.estados.forEach((e) => e(estado));
  }
}
