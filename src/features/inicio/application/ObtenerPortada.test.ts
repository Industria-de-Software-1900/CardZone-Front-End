import { fail, ok, type Result } from "../../../core/result/Result";
import type {
  AnuncioPortada,
  CategoriaPortada,
} from "../domain/entities/Portada";
import type { PortadaFallo } from "../domain/errors/PortadaFallo";
import type { PortadaRepository } from "../domain/repositories/PortadaRepository";
import { anuncioDePrueba } from "../testing";
import { ObtenerPortada } from "./ObtenerPortada";

class RepositorioFalso implements PortadaRepository {
  limites: number[] = [];
  constructor(
    private readonly categorias: Result<CategoriaPortada[], PortadaFallo>,
    private readonly anuncios: Record<
      number,
      Result<AnuncioPortada[], PortadaFallo>
    >,
  ) {}
  async obtenerCategorias() {
    return this.categorias;
  }
  async obtenerRecientes(categoriaId: number, limite: number) {
    this.limites.push(limite);
    return this.anuncios[categoriaId] ?? ok([]);
  }
}

const CATEGORIAS = [
  { id: 1, nombre: "Cartas TCG" },
  { id: 2, nombre: "Videojuegos" },
];

describe("ObtenerPortada", () => {
  it("arma una sección por categoría con sus anuncios", async () => {
    const repo = new RepositorioFalso(ok(CATEGORIAS), {
      1: ok([anuncioDePrueba("a")]),
      2: ok([anuncioDePrueba("b"), anuncioDePrueba("c")]),
    });

    const res = await new ObtenerPortada(repo).ejecutar();

    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value.map((s) => s.categoria.nombre)).toEqual([
        "Cartas TCG",
        "Videojuegos",
      ]);
      expect(res.value.map((s) => s.anuncios.length)).toEqual([1, 2]);
      expect(res.value.every((s) => !s.fallo)).toBe(true);
    }
    expect(repo.limites).toEqual([10, 10]);
  });

  it("si una categoría falla, marca solo esa sección", async () => {
    const repo = new RepositorioFalso(ok(CATEGORIAS), {
      1: fail({ tipo: "red" }),
      2: ok([anuncioDePrueba("b")]),
    });

    const res = await new ObtenerPortada(repo).ejecutar();

    expect(res.ok && res.value.map((s) => s.fallo)).toEqual([true, false]);
  });

  it("si no hay categorías falla con el mismo error", async () => {
    const repo = new RepositorioFalso(fail({ tipo: "servidor" }), {});
    const res = await new ObtenerPortada(repo).ejecutar();
    expect(!res.ok && res.error.tipo).toBe("servidor");
  });
});
