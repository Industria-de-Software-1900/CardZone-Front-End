/** Formas JSON del contrato `ConversacionesController` del backend (camelCase, como el resto de la API). */
export interface AnuncioDto {
  id?: unknown;
  titulo?: unknown;
  fotoUrl?: unknown;
  precio?: unknown;
}

export interface InterlocutorDto {
  id?: unknown;
  nombreUsuario?: unknown;
}

export interface ConversacionDto {
  id?: unknown;
  publicacion?: AnuncioDto;
  interlocutor?: InterlocutorDto;
  ultimoMensaje?: {
    texto?: unknown;
    tieneFoto?: unknown;
    enviadoEn?: unknown;
  } | null;
  noLeidos?: unknown;
  /** HU-07.3 (contrato pendiente): usted bloqueó a la otra persona. */
  bloqueadoPorMi?: unknown;
  /** HU-07.3 (contrato pendiente): la otra persona lo bloqueó a usted. */
  bloqueadoPorOtro?: unknown;
}

export interface MensajeDto {
  id?: unknown;
  conversacionId?: unknown;
  autorId?: unknown;
  texto?: unknown;
  fotoUrl?: unknown;
  /** Solo en los mensajes de sistema de una oferta (`docs/api/contrato-ofertas.md`). */
  ofertaId?: unknown;
  enviadoEn?: unknown;
  /** HU-07.3 (contrato pendiente): el servidor detectó palabras de riesgo. */
  marcadoRiesgo?: unknown;
}
