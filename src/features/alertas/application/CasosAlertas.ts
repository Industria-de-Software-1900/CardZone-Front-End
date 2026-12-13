import { fail, type Result } from "../../../core/result/Result";
import type { AlertaBusqueda, OpcionesAlerta } from "../domain/entities/Alerta";
import type { AlertasFallo } from "../domain/errors/AlertasFallo";
import type {
  AlertasRepository,
  OpcionesAlertaRepository,
} from "../domain/repositories/AlertasRepository";
import {
  construirNuevaAlerta,
  validarAlerta,
  type FormularioAlerta,
} from "../domain/validation/reglasAlerta";

export class ListarAlertas {
  constructor(private readonly repository: AlertasRepository) {}
  ejecutar(): Promise<Result<AlertaBusqueda[], AlertasFallo>> {
    return this.repository.listar();
  }
}

/** Valida con las reglas del backend antes de enviar. */
export class CrearAlerta {
  constructor(private readonly repository: AlertasRepository) {}
  async ejecutar(
    formulario: FormularioAlerta,
  ): Promise<Result<AlertaBusqueda, AlertasFallo>> {
    const errores = validarAlerta(formulario);
    if (Object.keys(errores).length > 0) {
      return fail({ tipo: "validacion", errores });
    }
    return this.repository.crear(construirNuevaAlerta(formulario));
  }
}

export class CambiarEstadoAlerta {
  constructor(private readonly repository: AlertasRepository) {}
  ejecutar(
    id: string,
    activa: boolean,
  ): Promise<Result<AlertaBusqueda, AlertasFallo>> {
    return this.repository.cambiarEstado(id, activa);
  }
}

export class EliminarAlerta {
  constructor(private readonly repository: AlertasRepository) {}
  ejecutar(id: string): Promise<Result<void, AlertasFallo>> {
    return this.repository.eliminar(id);
  }
}

export class ObtenerOpcionesAlerta {
  constructor(private readonly repository: OpcionesAlertaRepository) {}
  ejecutar(): Promise<Result<OpcionesAlerta, AlertasFallo>> {
    return this.repository.obtener();
  }
}
