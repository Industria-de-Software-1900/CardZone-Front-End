/** Anuncio sobre el que se conversa; se muestra fijo arriba del chat. */
export interface AnuncioConversacion {
  id: string;
  titulo: string;
  fotoUrl: string | null;
  precio: number | null;
}

export interface Interlocutor {
  id: string;
  nombre: string;
}

/** Fila de la lista de conversaciones. */
export interface ResumenConversacion {
  id: string;
  anuncio: AnuncioConversacion;
  interlocutor: Interlocutor;
  ultimoMensaje: string | null;
  /** Fecha ISO del último mensaje. */
  ultimoMensajeEn: string | null;
  noLeidos: number;
}

/**
 * Bloqueo entre las dos personas de la conversación (HU-07.3):
 * `yo` = usted bloqueó a la otra persona; `otro` = la otra persona lo bloqueó a usted.
 */
export type BloqueoConversacion = "ninguno" | "yo" | "otro";

/** Cabecera del chat: el anuncio y con quién se habla. */
export interface Conversacion {
  id: string;
  anuncio: AnuncioConversacion;
  interlocutor: Interlocutor;
  bloqueo: BloqueoConversacion;
}
