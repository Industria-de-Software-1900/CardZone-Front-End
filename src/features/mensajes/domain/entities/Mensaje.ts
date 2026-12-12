export type EstadoEnvio = "enviando" | "enviado" | "fallido";

export interface Mensaje {
  id: string;
  conversacionId: string;
  /** El adaptador compara el autor con el usuario de la sesión. */
  esMio: boolean;
  texto: string | null;
  fotoUrl: string | null;
  /** Fecha ISO de envío. */
  enviadoEn: string;
  estado: EstadoEnvio;
}
