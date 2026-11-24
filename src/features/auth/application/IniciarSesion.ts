import type { Result } from "../../../core/result/Result";
import { fail } from "../../../core/result/Result";
import type {
  CredencialesLogin,
  TokensAuth,
} from "../domain/entities/CredencialesLogin";
import type { LoginFallo } from "../domain/errors/LoginFallo";
import type { AuthRepository } from "../domain/repositories/AuthRepository";
import {
  hayErroresLogin,
  validarLogin,
} from "../domain/validation/reglasLogin";

export class IniciarSesion {
  constructor(private readonly authRepository: AuthRepository) {}

  async ejecutar(
    credenciales: CredencialesLogin,
  ): Promise<Result<TokensAuth, LoginFallo>> {
    const errores = validarLogin(credenciales);
    if (hayErroresLogin(errores)) {
      return fail({
        tipo: "validacion",
        errores: errores as Record<string, string>,
      });
    }

    const payloadLimpio: CredencialesLogin = {
      usuarioCorreo: credenciales.usuarioCorreo.trim(),
      contrasena: credenciales.contrasena,
      dispositivo: credenciales.dispositivo,
    };

    return await this.authRepository.login(payloadLimpio);
  }
}
