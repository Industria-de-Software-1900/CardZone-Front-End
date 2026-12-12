import { fail, ok, type Result } from "../../../core/result/Result";
import type { CatalogosPublicacion } from "../domain/entities/CatalogosPublicacion";
import type { NuevaPublicacion } from "../domain/entities/NuevaPublicacion";
import type { PublicarFallo } from "../domain/errors/PublicarFallo";
import type { PublicacionRepository } from "../domain/repositories/PublicacionRepository";
import { crearBorradorInicial } from "../domain/entities/BorradorPublicacion";
import { borradorCompleto, catalogosReales } from "../testing/borradorCompleto";
import { EditarPublicacion } from "./EditarPublicacion";
import { ObtenerCatalogosPublicacion } from "./ObtenerCatalogosPublicacion";

class RepoFalso implements PublicacionRepository {
  editadas: { id: string; publicacion: NuevaPublicacion }[] = [];
  respuesta: Result<void, PublicarFallo> = ok(undefined);
  async crear() {
    return ok({ id: "x" });
  }
  async obtenerParaEditar() {
    return fail<PublicarFallo>({ tipo: "noEncontrada" });
  }
  async editar(id: string, publicacion: NuevaPublicacion) {
    this.editadas.push({ id, publicacion });
    return this.respuesta;
  }
}

function crear() {
  const repo = new RepoFalso();
  const obtener = new ObtenerCatalogosPublicacion({
    obtenerCatalogos: async () => ok(catalogosReales()),
  });
  const respaldo: CatalogosPublicacion = catalogosReales();
  return { repo, caso: new EditarPublicacion(repo, obtener, respaldo) };
}

describe("EditarPublicacion", () => {
  it("hace el PUT del anuncio conservando su categoría original", async () => {
    const { repo, caso } = crear();

    const res = await caso.ejecutar(
      { id: "p-9", categoriaId: 42 },
      borradorCompleto(),
    );

    expect(res.ok).toBe(true);
    expect(repo.editadas).toHaveLength(1);
    expect(repo.editadas[0]?.id).toBe("p-9");
    expect(repo.editadas[0]?.publicacion.categoriaId).toBe(42);
    expect(repo.editadas[0]?.publicacion.titulo).toBe("Charizard");
  });

  it("no llama al servidor si el borrador es inválido", async () => {
    const { repo, caso } = crear();
    const res = await caso.ejecutar(
      { id: "p-9", categoriaId: 1 },
      crearBorradorInicial(),
    );
    expect(res.ok).toBe(false);
    expect(res.ok === false && res.error.tipo).toBe("validacion");
    expect(repo.editadas).toHaveLength(0);
  });

  it("propaga el fallo del servidor", async () => {
    const { repo, caso } = crear();
    repo.respuesta = fail({ tipo: "conflicto", mensaje: "En negociación." });
    const res = await caso.ejecutar(
      { id: "p-9", categoriaId: 1 },
      borradorCompleto(),
    );
    expect(res).toEqual({
      ok: false,
      error: { tipo: "conflicto", mensaje: "En negociación." },
    });
  });
});
