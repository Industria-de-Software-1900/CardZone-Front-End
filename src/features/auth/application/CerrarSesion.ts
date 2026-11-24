import type { TokenStorage } from "../../../core/storage/TokenStorage";
import type { AuthRepository } from "../domain/repositories/AuthRepository";

/**
 * Caso de uso: Cerrar sesión.
 * Cumple con la recomendación del backend: llama a POST /api/v1/auth/logout con el refreshToken,
 * pero ejecuta la limpieza del almacenamiento en un bloque finally para garantizar que la sesión
 * local siempre se cierre, incluso si no hay conexión o el token ya expiró.
 */
export class CerrarSesion {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly tokenStorage: TokenStorage,
  ) {}

  async ejecutar(): Promise<void> {
    try {
      const refreshToken = await this.tokenStorage.obtenerRefreshToken();
      if (refreshToken) {
        await this.authRepository.logout(refreshToken);
      }
    } catch {
      // Ignorar fallos de red en logout remoto
    } finally {
      // Garantizar eliminación local de tokens siempre
      await this.tokenStorage.eliminarTokens();
    }
  }
}
