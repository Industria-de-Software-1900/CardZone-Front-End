import type { Ciudad } from "./Ciudad";

/** Lo que la persona escribe en el formulario (sin normalizar). */
export interface DatosRegistro {
  usuario: string;
  correo: string;
  /** Solo los 8 dígitos locales, sin prefijo ni guion. */
  telefono: string;
  ciudad: Ciudad | null;
  contrasena: string;
  confirmarContrasena: string;
}

/** Datos ya validados y normalizados, listos para enviar. No incluye la confirmación. */
export interface NuevaCuenta {
  usuario: string;
  correo: string;
  /** Formato E.164, por ejemplo +50499991234. */
  telefono: string;
  ciudad: Ciudad;
  contrasena: string;
}

export interface CuentaCreada {
  id: string;
}

export const CAMPOS_REGISTRO = [
  "usuario",
  "correo",
  "telefono",
  "ciudad",
  "contrasena",
  "confirmarContrasena",
] as const;

export type CampoRegistro = (typeof CAMPOS_REGISTRO)[number];
export type ErroresRegistro = Partial<Record<CampoRegistro, string>>;
