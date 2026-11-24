import type { Result } from "../../../../core/result/Result";
import type {
  CredencialesLogin,
  TokensAuth,
} from "../entities/CredencialesLogin";
import type { LoginFallo } from "../errors/LoginFallo";

/**
 * Contrato del repositorio de autenticación según ISP y DIP.
 */
export interface AuthRepository {
  login(
    credenciales: CredencialesLogin,
  ): Promise<Result<TokensAuth, LoginFallo>>;
  refresh(refreshToken: string): Promise<Result<TokensAuth, void>>;
  logout(refreshToken: string): Promise<Result<void, void>>;
}
