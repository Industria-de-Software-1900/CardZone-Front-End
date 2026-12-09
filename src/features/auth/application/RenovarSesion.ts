import type { Result } from "../../../core/result/Result";
import type { TokensAuth } from "../domain/entities/CredencialesLogin";
import type { AuthRepository } from "../domain/repositories/AuthRepository";
import type { TokenStorage } from "../../../core/storage/TokenStorage";

export class RenovarSesion {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly tokenStorage: TokenStorage,
  ) {}

  async ejecutar(): Promise<Result<TokensAuth, void>> {
    const refreshToken = await this.tokenStorage.obtenerRefreshToken();
    if (!refreshToken) {
      await this.tokenStorage.eliminarTokens();
      return { ok: false, error: undefined };
    }

    const resultado = await this.authRepository.refresh(refreshToken);
    if (resultado.ok) {
      await this.tokenStorage.guardarTokens(
        resultado.value.accessToken,
        resultado.value.refreshToken,
      );
    } else {
      await this.tokenStorage.eliminarTokens();
    }

    return resultado;
  }
}
