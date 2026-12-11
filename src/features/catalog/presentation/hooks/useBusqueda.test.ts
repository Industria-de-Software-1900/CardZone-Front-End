import React from "react";
import { act, create, ReactTestRenderer } from "react-test-renderer";
import { fail, ok, type Result } from "../../../../core/result/Result";
import { BuscarPublicaciones } from "../../application/ConsultasPublicaciones";
import {
  FILTROS_VACIOS,
  type FiltrosBusqueda,
} from "../../domain/entities/FiltrosBusqueda";
import type {
  Pagina,
  TarjetaPublicacion,
} from "../../domain/entities/Publicacion";
import type {
  ConsultaFallo,
  PublicacionesRepository,
} from "../../domain/repositories/PublicacionesRepository";
import { chipsDeFiltros } from "../chipsFiltros";
import { useBusqueda } from "./useBusqueda";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

type R = Result<Pagina<TarjetaPublicacion>, ConsultaFallo>;

const tarjeta = (id: string): TarjetaPublicacion => ({
  id,
  titulo: `Anuncio ${id}`,
  precio: 10,
  modalidad: "Venta",
  fotoUrl: null,
  condicion: "NM",
  verificada: false,
  ciudad: "",
});

const pagina = (n: number, ids: string[], total: number): R =>
  ok({ items: ids.map(tarjeta), pagina: n, tamanoPagina: 2, total });

/** Repositorio cuyas búsquedas quedan pendientes hasta resolverlas en la prueba. */
function repoControlado() {
  const llamadas: {
    filtros: FiltrosBusqueda;
    pagina: number;
    resolver: (r: R) => void;
  }[] = [];
  const repo = {
    buscar: (filtros: FiltrosBusqueda, p: number) =>
      new Promise<R>((resolver) =>
        llamadas.push({ filtros, pagina: p, resolver }),
      ),
  } as unknown as PublicacionesRepository;
  const resolver = async (i: number, r: R) => {
    await act(async () => llamadas[i]!.resolver(r));
  };
  return { llamadas, resolver, buscar: new BuscarPublicaciones(repo) };
}

function montar(buscar: BuscarPublicaciones, filtros: FiltrosBusqueda) {
  let actual!: ReturnType<typeof useBusqueda>;
  let renderer!: ReactTestRenderer;
  const Prueba = ({ f }: { f: FiltrosBusqueda }) => {
    actual = useBusqueda(buscar, f);
    return null;
  };
  act(() => {
    renderer = create(React.createElement(Prueba, { f: filtros }));
  });
  return {
    hook: () => actual,
    cambiarFiltros: (f: FiltrosBusqueda) =>
      act(() => renderer.update(React.createElement(Prueba, { f }))),
    desmontar: () => act(() => renderer.unmount()),
  };
}

describe("useBusqueda", () => {
  it("carga la página 1 y luego agrega páginas con scroll infinito", async () => {
    const { llamadas, resolver, buscar } = repoControlado();
    const { hook, desmontar } = montar(buscar, FILTROS_VACIOS);
    expect(hook().cargando).toBe(true);

    await resolver(0, pagina(1, ["a", "b"], 3));
    expect(hook().items.map((i) => i.id)).toEqual(["a", "b"]);
    expect(hook().hayMas).toBe(true);

    act(() => hook().cargarMas());
    expect(hook().cargandoMas).toBe(true);
    expect(llamadas[1]?.pagina).toBe(2);
    act(() => hook().cargarMas()); // no duplica la petición mientras carga
    expect(llamadas).toHaveLength(2);

    await resolver(1, pagina(2, ["c"], 3));
    expect(hook().items.map((i) => i.id)).toEqual(["a", "b", "c"]);
    expect(hook().hayMas).toBe(false);
    act(() => hook().cargarMas());
    expect(llamadas).toHaveLength(2);
    desmontar();
  });

  it("al cambiar filtros reinicia y descarta la respuesta anterior", async () => {
    const { llamadas, resolver, buscar } = repoControlado();
    const { hook, cambiarFiltros, desmontar } = montar(buscar, FILTROS_VACIOS);

    cambiarFiltros({ ...FILTROS_VACIOS, q: "zelda" });
    expect(llamadas[1]?.filtros.q).toBe("zelda");

    await resolver(1, pagina(1, ["z"], 1));
    await resolver(0, pagina(1, ["viejo"], 1));
    expect(hook().items.map((i) => i.id)).toEqual(["z"]);
    desmontar();
  });

  it("no repite la búsqueda si los filtros son iguales (nuevo objeto)", () => {
    const { llamadas, buscar } = repoControlado();
    const { cambiarFiltros, desmontar } = montar(buscar, FILTROS_VACIOS);
    cambiarFiltros({ ...FILTROS_VACIOS });
    expect(llamadas).toHaveLength(1);
    desmontar();
  });

  it("error en la primera página y reintento", async () => {
    const { llamadas, resolver, buscar } = repoControlado();
    const { hook, desmontar } = montar(buscar, FILTROS_VACIOS);
    await resolver(0, fail("red"));
    expect(hook().error).toBe("red");
    expect(hook().cargando).toBe(false);

    act(() => hook().reintentar());
    expect(hook().cargando).toBe(true);
    await resolver(1, pagina(1, ["a"], 1));
    expect(hook().error).toBeNull();
    expect(llamadas).toHaveLength(2);
    desmontar();
  });
});

describe("chipsDeFiltros", () => {
  it("muestra los filtros activos con nombres legibles", () => {
    const chips = chipsDeFiltros(
      {
        ...FILTROS_VACIOS,
        categoria: "2",
        plataforma: "7",
        precioMin: 100,
        soloVerificados: true,
      },
      {
        categorias: [{ id: "2", etiqueta: "Videojuegos", tipo: "videojuego" }],
        juegos: [],
        plataformas: [{ id: "7", etiqueta: "N64" }],
        condiciones: { carta: [], videojuego: [] },
      },
    );
    expect(chips.map((c) => c.etiqueta)).toEqual([
      "Videojuegos",
      "N64",
      "Desde L. 100.00",
      "Solo verificados",
    ]);
    expect(chips[2]?.quita).toEqual(["precioMin", "precioMax"]);
  });
});
