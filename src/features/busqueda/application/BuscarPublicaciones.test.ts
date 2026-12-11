import { ok } from "../../../core/result/Result";
import {
  crearFiltrosBusqueda,
  SIN_FILTROS,
  type FiltrosBusqueda,
} from "../domain/entities/FiltrosBusqueda";
import type { BusquedaRepository } from "../domain/repositories/BusquedaRepository";
import { paginaDePrueba } from "../testing";
import { BuscarPublicaciones } from "./BuscarPublicaciones";

class RepositorioFalso implements BusquedaRepository {
  recibidos: FiltrosBusqueda[] = [];
  async buscar(filtros: FiltrosBusqueda) {
    this.recibidos.push(filtros);
    return ok(paginaDePrueba(["a"]));
  }
}

describe("BuscarPublicaciones", () => {
  it("normaliza el texto antes de consultar", async () => {
    const repo = new RepositorioFalso();

    const res = await new BuscarPublicaciones(repo).ejecutar(
      crearFiltrosBusqueda("  pikachu   vmax "),
    );

    expect(res.ok).toBe(true);
    expect(repo.recibidos[0]?.texto).toBe("pikachu vmax");
  });

  it("permite el texto vacío (lista recientes)", async () => {
    const repo = new RepositorioFalso();

    await new BuscarPublicaciones(repo).ejecutar(crearFiltrosBusqueda(""));

    expect(repo.recibidos).toHaveLength(1);
  });

  it("rechaza más de 100 caracteres sin llamar al servidor", async () => {
    const repo = new RepositorioFalso();

    const res = await new BuscarPublicaciones(repo).ejecutar(
      crearFiltrosBusqueda("a".repeat(101)),
    );

    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.tipo).toBe("validacion");
    expect(repo.recibidos).toHaveLength(0);
  });

  it("rechaza un rango de precio inválido sin llamar al servidor", async () => {
    const repo = new RepositorioFalso();

    const res = await new BuscarPublicaciones(repo).ejecutar(
      crearFiltrosBusqueda("", 1, {
        ...SIN_FILTROS,
        precioMin: 500,
        precioMax: 100,
      }),
    );

    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.tipo).toBe("validacion");
    expect(repo.recibidos).toHaveLength(0);
  });

  it("envía los filtros válidos al repositorio", async () => {
    const repo = new RepositorioFalso();

    await new BuscarPublicaciones(repo).ejecutar(
      crearFiltrosBusqueda("", 2, { ...SIN_FILTROS, juego: 3 }),
    );

    expect(repo.recibidos[0]).toMatchObject({ juego: 3, pagina: 2 });
  });
});
