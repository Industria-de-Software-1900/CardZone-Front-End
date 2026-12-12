import { ok, type Result } from "../../../core/result/Result";
import type { PaginaMisPublicaciones } from "../domain/entities/MiPublicacion";
import type { MisPublicacionesFallo } from "../domain/errors/MisPublicacionesFallo";
import type {
  ConsultaMisPublicaciones,
  MisPublicacionesRepository,
} from "../domain/repositories/MisPublicacionesRepository";
import { EliminarPublicacion } from "./EliminarPublicacion";
import {
  ListarMisPublicaciones,
  TAMANO_PAGINA,
} from "./ListarMisPublicaciones";
import { PausarPublicacion } from "./PausarPublicacion";
import { ReactivarPublicacion } from "./ReactivarPublicacion";

class RepoFalso implements MisPublicacionesRepository {
  consultas: ConsultaMisPublicaciones[] = [];
  llamadas: string[] = [];
  async listar(c: ConsultaMisPublicaciones) {
    this.consultas.push(c);
    return ok<PaginaMisPublicaciones>({
      items: [],
      pagina: c.pagina,
      tamanoPagina: c.tamanoPagina,
      total: 0,
    });
  }
  private async accion(nombre: string, id: string) {
    this.llamadas.push(`${nombre}:${id}`);
    const r: Result<void, MisPublicacionesFallo> = ok(undefined);
    return r;
  }
  pausar(id: string) {
    return this.accion("pausar", id);
  }
  reactivar(id: string) {
    return this.accion("reactivar", id);
  }
  eliminar(id: string) {
    return this.accion("eliminar", id);
  }
}

describe("casos de uso de Mis publicaciones", () => {
  it("el filtro «Todas» no pide un estado y los demás sí", async () => {
    const repo = new RepoFalso();
    const caso = new ListarMisPublicaciones(repo);
    await caso.ejecutar("Todas", 1);
    await caso.ejecutar("Vendida", 3);
    expect(repo.consultas).toEqual([
      { estado: undefined, pagina: 1, tamanoPagina: TAMANO_PAGINA },
      { estado: "Vendida", pagina: 3, tamanoPagina: TAMANO_PAGINA },
    ]);
  });

  it("pausar, reactivar y eliminar delegan en el repositorio", async () => {
    const repo = new RepoFalso();
    await new PausarPublicacion(repo).ejecutar("a");
    await new ReactivarPublicacion(repo).ejecutar("b");
    await new EliminarPublicacion(repo).ejecutar("c");
    expect(repo.llamadas).toEqual(["pausar:a", "reactivar:b", "eliminar:c"]);
  });
});
