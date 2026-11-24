import type { SesionAutenticada } from "../entities/Login";

export interface SesionStorageRepository {
  guardar(sesion: SesionAutenticada): Promise<void>;
  obtener(): Promise<SesionAutenticada | null>;
  limpiar(): Promise<void>;
}
