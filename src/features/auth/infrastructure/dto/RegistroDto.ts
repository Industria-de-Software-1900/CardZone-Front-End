/**
 * Contratos exactos con la API (CardZone.Application ... RegistroRequest / RegistroResponse).
 * Solo esta carpeta conoce estos nombres; el resto de la app usa el dominio.
 */
export interface RegistroRequestDto {
  usuario: string;
  correo: string;
  /** RegistroRequest.Contrasena (sin ñ: el back quitó [JsonPropertyName("contraseña")]). */
  contrasena: string;
  /** Hoy el back recibe la ciudad como texto. Ver registroMapper. */
  ciudad: string;
  /**
   * PENDIENTE EN EL BACK: el DTO actual no trae teléfono, pero la tabla
   * cuentas.usuarios lo exige (NOT NULL). Si el back no lo declara, lo ignora.
   */
  telefono: string;
}

export interface RegistroResponseDto {
  id: string;
}

/** Formato ProblemDetails de ASP.NET Core, con los errores por campo que agrega FluentValidation. */
export interface ProblemDetailsDto {
  title?: string;
  detail?: string;
  errors?: Record<string, string[] | string>;
}
