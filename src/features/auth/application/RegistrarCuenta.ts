import type { Result } from "../../../core/result/Result";
import { fail } from "../../../core/result/Result";
import type { CuentaCreada, DatosRegistro } from "../domain/entities/Registro";
import type { RegistroFallo } from "../domain/errors/RegistroFallo";
import type { CuentaRepository } from "../domain/repositories/CuentaRepository";
import { normalizarRegistro } from "../domain/validation/reglasRegistro";

export class RegistrarCuenta {
  constructor(private readonly cuentaRepository: CuentaRepository) {}

  async ejecutar(
    datos: DatosRegistro,
  ): Promise<Result<CuentaCreada, RegistroFallo>> {
    if (!datos.ciudad) {
      return fail({
        tipo: "validacion",
        errores: { ciudad: "Seleccione su ciudad" },
      });
    }
    const nuevaCuenta = normalizarRegistro(datos, datos.ciudad);
    return this.cuentaRepository.registrar(nuevaCuenta);
  }
}
