import type { Result } from '../../../../core/result/Result';
import type { CuentaCreada, NuevaCuenta } from '../entities/Registro';
import type { RegistroFallo } from '../errors/RegistroFallo';

export interface CuentaRepository {
  registrar(cuenta: NuevaCuenta): Promise<Result<CuentaCreada, RegistroFallo>>;
}
