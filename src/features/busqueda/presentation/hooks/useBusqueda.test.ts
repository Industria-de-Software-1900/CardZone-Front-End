import React from "react";
import { act, create, ReactTestRenderer } from "react-test-renderer";
import { fail, ok, type Result } from "../../../../core/result/Result";
import { BuscarPublicaciones } from "../../application/BuscarPublicaciones";
import {
  SIN_FILTROS,
  type FiltrosBusqueda,
} from "../../domain/entities/FiltrosBusqueda";
import type { PaginaResultados } from "../../domain/entities/ResultadoBusqueda";
import type { BusquedaFallo } from "../../domain/errors/BusquedaFallo";
import type { BusquedaRepository } from "../../domain/repositories/BusquedaRepository";
import { paginaDePrueba } from "../../testing";
import { RETRASO_BUSQUEDA_MS, useBusqueda } from "./useBusqueda";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

type Respuesta = Result<PaginaResultados, BusquedaFallo>;

/** Repositorio controlable: cada consulta queda pendiente hasta que la prueba la resuelve. */
class RepositorioControlado implements BusquedaRepository {
  consultas: { filtros: FiltrosBusqueda; resolver: (r: Respuesta) => void }[] =
    [];
  buscar(filtros: FiltrosBusqueda) {
    return new Promise<Respuesta>((resolver) => {
      this.consultas.push({ filtros, resolver });
    });
  }
  textos = () => this.consultas.map((c) => c.filtros.texto);
}

function montar(textoInicial = "", filtrosIniciales = SIN_FILTROS) {
  const repo = new RepositorioControlado();
  const caso = new BuscarPublicaciones(repo);
  let actual!: ReturnType<typeof useBusqueda>;
  let renderer!: ReactTestRenderer;
  const Prueba = () => {
    actual = useBusqueda(caso, {
      texto: textoInicial,
      filtros: filtrosIniciales,
    });
    return null;
  };
  act(() => {
    renderer = create(React.createElement(Prueba));
  });
  return {
    hook: () => actual,
    repo,
    desmontar: () =>
      act(() => {
        renderer.unmount();
      }),
  };
}

const esperar = (ms: number) =>
  act(async () => {
    jest.advanceTimersByTime(ms);
  });

const resolver = (
  repo: RepositorioControlado,
  indice: number,
  respuesta: Respuesta,
) =>
  act(async () => {
    repo.consultas[indice]?.resolver(respuesta);
  });

describe("useBusqueda", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it("al abrir consulta con el texto inicial y muestra «cargando» hasta recibir datos", async () => {
    const { hook, repo, desmontar } = montar("pokemon");
    await esperar(0);

    expect(repo.textos()).toEqual(["pokemon"]);
    expect(hook().cargando).toBe(true);

    await resolver(repo, 0, ok(paginaDePrueba(["a", "b"], 2)));

    expect(hook().cargando).toBe(false);
    expect(hook().items.map((i) => i.id)).toEqual(["a", "b"]);
    expect(hook().total).toBe(2);
    desmontar();
  });

  it("espera 300 ms sin escribir y hace una sola consulta con el último texto", async () => {
    const { hook, repo, desmontar } = montar();
    await esperar(0);
    await resolver(repo, 0, ok(paginaDePrueba([])));

    act(() => hook().cambiarTexto("p"));
    await esperar(100);
    act(() => hook().cambiarTexto("pi"));
    await esperar(100);
    act(() => hook().cambiarTexto("pik"));
    await esperar(RETRASO_BUSQUEDA_MS - 1);
    expect(repo.textos()).toEqual([""]);

    await esperar(1);

    expect(repo.textos()).toEqual(["", "pik"]);
    desmontar();
  });

  it("descarta la respuesta de un texto anterior que llega tarde", async () => {
    const { hook, repo, desmontar } = montar();
    await esperar(0);
    await resolver(repo, 0, ok(paginaDePrueba([])));

    act(() => hook().cambiarTexto("pok"));
    await esperar(RETRASO_BUSQUEDA_MS);
    act(() => hook().cambiarTexto("pokemon"));
    await esperar(RETRASO_BUSQUEDA_MS);
    expect(repo.textos()).toEqual(["", "pok", "pokemon"]);

    await resolver(repo, 2, ok(paginaDePrueba(["nuevo"])));
    await resolver(repo, 1, ok(paginaDePrueba(["viejo"])));

    expect(hook().items.map((i) => i.id)).toEqual(["nuevo"]);
    desmontar();
  });

  it("buscarAhora consulta sin esperar el retraso (Enter o lupa)", async () => {
    const { hook, repo, desmontar } = montar();
    await esperar(0);
    await resolver(repo, 0, ok(paginaDePrueba([])));

    await act(async () => hook().buscarAhora("  mario  "));

    expect(repo.textos()).toEqual(["", "mario"]);
    desmontar();
  });

  it("sin resultados deja la lista vacía y sin error", async () => {
    const { hook, repo, desmontar } = montar("zzz");
    await esperar(0);

    await resolver(repo, 0, ok(paginaDePrueba([])));

    expect(hook().items).toEqual([]);
    expect(hook().error).toBeUndefined();
    expect(hook().cargando).toBe(false);
    desmontar();
  });

  it("muestra el error de red y reintentar vuelve a consultar", async () => {
    const { hook, repo, desmontar } = montar("zelda");
    await esperar(0);

    await resolver(repo, 0, fail({ tipo: "red" }));
    expect(hook().error).toMatch(/Sin conexión/);

    act(() => hook().reintentar());
    await esperar(0);
    expect(repo.textos()).toEqual(["zelda", "zelda"]);

    await resolver(repo, 1, ok(paginaDePrueba(["z"])));
    expect(hook().error).toBeUndefined();
    expect(hook().items).toHaveLength(1);
    desmontar();
  });

  it("cargarMas (scroll infinito) agrega la siguiente página y marca el final", async () => {
    const { hook, repo, desmontar } = montar("mario");
    await esperar(0);
    await resolver(repo, 0, ok(paginaDePrueba(["a", "b"], 3, 1)));
    expect(hook().hayMas).toBe(true);

    let promesa!: Promise<void>;
    act(() => {
      promesa = hook().cargarMas();
    });
    expect(repo.consultas[1]?.filtros.pagina).toBe(2);
    await resolver(repo, 1, ok(paginaDePrueba(["c"], 3, 2)));
    await act(async () => promesa);

    expect(hook().items.map((i) => i.id)).toEqual(["a", "b", "c"]);
    expect(hook().hayMas).toBe(false);
    desmontar();
  });

  it("aplicar filtros consulta al instante con los filtros nuevos", async () => {
    const { hook, repo, desmontar } = montar("mario");
    await esperar(0);
    await resolver(repo, 0, ok(paginaDePrueba(["a"])));

    act(() =>
      hook().aplicarFiltros({
        ...SIN_FILTROS,
        juego: 3,
        precioMax: 500,
        soloVerificados: true,
      }),
    );
    await esperar(0);

    expect(repo.consultas).toHaveLength(2);
    expect(repo.consultas[1]?.filtros).toMatchObject({
      texto: "mario",
      juego: 3,
      precioMax: 500,
      soloVerificados: true,
      pagina: 1,
    });
    desmontar();
  });

  it("quitar un chip elimina solo ese filtro y vuelve a consultar", async () => {
    const { hook, repo, desmontar } = montar("", {
      ...SIN_FILTROS,
      juego: 3,
      ciudad: "Tegucigalpa",
    });
    await esperar(0);
    await resolver(repo, 0, ok(paginaDePrueba(["a"])));

    act(() => hook().quitar("juego"));
    await esperar(0);

    expect(repo.consultas[1]?.filtros.juego).toBeNull();
    expect(repo.consultas[1]?.filtros.ciudad).toBe("Tegucigalpa");
    desmontar();
  });

  it("limpiar filtros conserva el orden elegido", async () => {
    const { hook, repo, desmontar } = montar("", {
      ...SIN_FILTROS,
      juego: 3,
      orden: "precio_asc",
    });
    await esperar(0);
    await resolver(repo, 0, ok(paginaDePrueba([])));

    act(() => hook().limpiarFiltros());
    await esperar(0);

    expect(repo.consultas[1]?.filtros).toMatchObject({
      juego: null,
      orden: "precio_asc",
    });
    desmontar();
  });

  it("cambiar la categoría reinicia juego, consola y condición", async () => {
    const { hook, repo, desmontar } = montar("", {
      ...SIN_FILTROS,
      categoria: 1,
      juego: 3,
      condicion: "NM",
    });
    await esperar(0);
    await resolver(repo, 0, ok(paginaDePrueba([])));

    act(() => hook().cambiarCategoria(2));
    await esperar(0);

    expect(repo.consultas[1]?.filtros).toMatchObject({
      categoria: 2,
      juego: null,
      condicion: null,
    });
    desmontar();
  });

  it("cambiar el orden consulta de nuevo con el orden elegido", async () => {
    const { hook, repo, desmontar } = montar();
    await esperar(0);
    await resolver(repo, 0, ok(paginaDePrueba([])));

    act(() => hook().cambiarOrden("precio_desc"));
    await esperar(0);

    expect(repo.consultas[1]?.filtros.orden).toBe("precio_desc");
    desmontar();
  });

  it("al cambiar los filtros descarta la respuesta de los filtros anteriores", async () => {
    const { hook, repo, desmontar } = montar();
    await esperar(0);

    act(() => hook().cambiarOrden("fecha"));
    await esperar(0);
    await resolver(repo, 1, ok(paginaDePrueba(["nuevo"])));
    await resolver(repo, 0, ok(paginaDePrueba(["viejo"])));

    expect(hook().items.map((i) => i.id)).toEqual(["nuevo"]);
    desmontar();
  });

  it("cargarMas conserva los filtros al pedir la siguiente página", async () => {
    const { hook, repo, desmontar } = montar("", { ...SIN_FILTROS, juego: 3 });
    await esperar(0);
    await resolver(repo, 0, ok(paginaDePrueba(["a"], 2, 1)));

    let promesa!: Promise<void>;
    act(() => {
      promesa = hook().cargarMas();
    });
    expect(repo.consultas[1]?.filtros).toMatchObject({ juego: 3, pagina: 2 });
    await resolver(repo, 1, ok(paginaDePrueba(["b"], 2, 2)));
    await act(async () => promesa);
    desmontar();
  });

  it("cargarMas no pide nada cuando ya se cargó todo", async () => {
    const { hook, repo, desmontar } = montar();
    await esperar(0);
    await resolver(repo, 0, ok(paginaDePrueba(["a"], 1)));

    await act(async () => hook().cargarMas());

    expect(repo.consultas).toHaveLength(1);
    desmontar();
  });
});
