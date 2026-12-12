export type EstadoEnvio = "enviando" | "enviado" | "fallido";

export interface Mensaje {
  id: string;
  conversacionId: string;
  /** El adaptador compara el autor con el usuario de la sesión. */
  esMio: boolean;
  texto: string | null;
  fotoUrl: string | null;
  /** Mensaje de sistema por un cambio en una oferta (HU-07.2): el chat dibuja su tarjeta. */
  ofertaId: string | null;
  /** Fecha ISO de envío. */
  enviadoEn: string;
  estado: EstadoEnvio;
}
