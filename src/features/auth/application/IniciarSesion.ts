import type { Result } from "../../../core/result/Result";
import type {
  CredencialesLogin,
  SesionAutenticada,
} from "../domain/entities/Login";
import type { LoginFallo } from "../domain/errors/LoginFallo";
import type { CuentaRepository } from "../domain/repositories/CuentaRepository";
import type { SesionStorageRepository } from "../domain/repositories/SesionStorageRepository";

export class IniciarSesion {
  constructor(
    private readonly cuentaRepo: CuentaRepository,
    private readonly sesionStorage: SesionStorageRepository,
  ) {}

  async ejecutar(
    credenciales: CredencialesLogin,
  ): Promise<Result<SesionAutenticada, LoginFallo>> {
    const resultado = await this.cuentaRepo.iniciarSesion({
      identificador: credenciales.identificador.trim(),
      contrasena: credenciales.contrasena,
    });

    if (resultado.ok) {
      await this.sesionStorage.guardar(resultado.value);
    }

    return resultado;
  }
}
