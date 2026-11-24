export interface TokensSesion {
  accessToken: string;
  refreshToken: string;
}

/**
 * Contrato para el almacenamiento seguro de credenciales y tokens.
 * Sigue el principio de inversión de dependencias (DIP) y segregación de interfaces (ISP).
 */
export interface TokenStorage {
  obtenerAccessToken(): Promise<string | null>;
  obtenerRefreshToken(): Promise<string | null>;
  obtenerTokens(): Promise<{
    accessToken: string | null;
    refreshToken: string | null;
  }>;
  guardarTokens(accessToken: string, refreshToken: string): Promise<void>;
  eliminarTokens(): Promise<void>;
}
