/** Persona que usted bloqueó (HU-07.3). */
export interface UsuarioBloqueado {
  id: string;
  nombre: string;
  /** Fecha ISO del bloqueo; null si el servidor no la envía. */
  bloqueadoEn: string | null;
}
