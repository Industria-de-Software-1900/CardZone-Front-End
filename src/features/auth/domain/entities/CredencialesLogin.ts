export interface CredencialesLogin {
  /** Nombre de usuario o correo electrónico del usuario */
  usuarioCorreo: string;
  /** Contraseña de la cuenta */
  contrasena: string;
  /** Identificador de dispositivo/plataforma (opcional) */
  dispositivo?: string;
}

export interface TokensAuth {
  accessToken: string;
  accessTokenExpiraEn: string;
  refreshToken: string;
  tokenType: string;
}
