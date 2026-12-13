import { fail, ok, type Result } from "../../../core/result/Result";
import type { PaginaDeseos } from "../domain/entities/Deseo";
import type { DeseosFallo } from "../domain/errors/DeseosFallo";
import type {
  DeseosLocales,
  DeseosRepository,
} from "../domain/repositories/DeseosRepository";

/** Máximo que acepta el backend por página. */
export const TAMANO_PAGINA_DESEOS = 20;

export class ListarDeseos {
  constructor(private readonly repository: DeseosRepository) {}

  ejecutar(pagina: number): Promise<Result<PaginaDeseos, DeseosFallo>> {
    return this.repository.listar(pagina, TAMANO_PAGINA_DESEOS);
  }
}

export class QuitarDeseo {
  constructor(private readonly repository: DeseosRepository) {}

  ejecutar(publicacionId: string): Promise<Result<void, DeseosFallo>> {
    return this.repository.quitar(publicacionId);
  }
}

/**
 * Sube a la cuenta los deseos guardados en el teléfono. Los anuncios que ya no existen
 * se descartan; los que no se pudieron subir (sin red, sesión vencida) se conservan
 * para reintentar. Devuelve cuántos se subieron o el último fallo.
 */
export class MigrarDeseosLocales {
  constructor(
    private readonly repository: DeseosRepository,
    private readonly locales: DeseosLocales,
  ) {}

  async ejecutar(): Promise<Result<number, DeseosFallo>> {
    const ids = await this.locales.leer();
    if (ids.length === 0) return ok(0);

    const pendientes: string[] = [];
    let migrados = 0;
    let ultimoFallo: DeseosFallo | null = null;

    for (let i = 0; i < ids.length; i++) {
      const id = ids[i];
      if (id === undefined) continue;
      const resultado = await this.repository.agregar(id);
      if (resultado.ok) {
        migrados++;
      } else if (resultado.error.tipo !== "noEncontrada") {
        ultimoFallo = resultado.error;
        pendientes.push(id);
        if (resultado.error.tipo === "sesion") {
          pendientes.push(...ids.slice(i + 1));
          break;
        }
      }
    }

    await this.locales.guardar(pendientes);
    return ultimoFallo ? fail(ultimoFallo) : ok(migrados);
  }
}
