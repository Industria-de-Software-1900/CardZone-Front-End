import { fail, ok, type Result } from "../../../core/result/Result";
import type { NuevaPublicacion } from "../domain/entities/NuevaPublicacion";
import type { CatalogosPublicacion } from "../domain/entities/CatalogosPublicacion";
import type { PublicarFallo } from "../domain/errors/PublicarFallo";
import type { PublicacionRepository } from "../domain/repositories/PublicacionRepository";
import type { CatalogosFallo } from "../domain/repositories/CatalogoPublicacionRepository";
import { borradorCompleto, catalogosReales } from "../testing/borradorCompleto";
import { ObtenerCatalogosPublicacion } from "./ObtenerCatalogosPublicacion";
import { PublicarArticulo } from "./PublicarArticulo";

class RepositorioFalso implements PublicacionRepository {
  recibidas: NuevaPublicacion[] = [];
  editadas: { id: string; publicacion: NuevaPublicacion }[] = [];
  respuestaEdicion: Result<void, PublicarFallo> = ok(undefined);
  respuesta: Result<{ id: string }, PublicarFallo> = ok({ id: "abc-123" });
  async crear(p: NuevaPublicacion) {
    this.recibidas.push(p);
    return this.respuesta;
  }
  async obtenerParaEditar() {
    return fail<PublicarFallo>({ tipo: "noEncontrada" });
  }
  async editar(id: string, p: NuevaPublicacion) {
    this.editadas.push({ id, publicacion: p });
    return this.respuestaEdicion;
  }
}

function crear(
  catalogos: Result<CatalogosPublicacion, CatalogosFallo> = ok(
    catalogosReales(),
  ),
) {
  const repo = new RepositorioFalso();
  const obtener = new ObtenerCatalogosPublicacion({
    obtenerCatalogos: async () => catalogos,
  });
  const respaldo: CatalogosPublicacion = {
    ...catalogosReales(),
    categorias: [],
  };
  return { repo, caso: new PublicarArticulo(repo, obtener, respaldo) };
}

describe("PublicarArticulo", () => {
  it("envía la publicación y devuelve el id creado", async () => {
    const { repo, caso } = crear();

    const res = await caso.ejecutar(borradorCompleto());

    expect(res).toEqual({ ok: true, value: { id: "abc-123" } });
    expect(repo.recibidas).toHaveLength(1);
    expect(repo.recibidas[0]?.categoriaId).toBe(1);
  });

  it("no llama al servidor si el borrador es inválido y devuelve los pasos con error", async () => {
    const { repo, caso } = crear();
    const borrador = borradorCompleto();
    borrador.paso3 = { ...borrador.paso3, ciudad: "" };

    const res = await caso.ejecutar(borrador);

    expect(repo.recibidas).toHaveLength(0);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.tipo).toBe("validacion");
  });

  it("devuelve el error del servidor sin alterarlo (ej. 400 del paso 2)", async () => {
    const { repo, caso } = crear();
    repo.respuesta = fail({
      tipo: "validacion",
      errores: [{ campo: "Fotos", paso: 2, mensaje: "Faltan fotos" }],
    });

    const res = await caso.ejecutar(borradorCompleto());

    expect(res).toEqual(repo.respuesta);
  });

  it("falla con «red» si no se pueden cargar los catálogos por falta de conexión", async () => {
    const { repo, caso } = crear(fail("red"));

    const res = await caso.ejecutar(borradorCompleto());

    expect(repo.recibidas).toHaveLength(0);
    expect(res).toEqual({ ok: false, error: { tipo: "red" } });
  });
});
