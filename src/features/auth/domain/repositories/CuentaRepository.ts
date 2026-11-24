import type { Result } from "../../../../core/result/Result";
import type { CredencialesLogin, SesionAutenticada } from "../entities/Login";
import type { CuentaCreada, NuevaCuenta } from "../entities/Registro";
import type { LoginFallo } from "../errors/LoginFallo";
import type { RegistroFallo } from "../errors/RegistroFallo";

export interface CuentaRepository {
  registrar(cuenta: NuevaCuenta): Promise<Result<CuentaCreada, RegistroFallo>>;
  iniciarSesion(
    credenciales: CredencialesLogin,
  ): Promise<Result<SesionAutenticada, LoginFallo>>;
}
