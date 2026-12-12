import React from "react";
import { act, create, ReactTestRenderer } from "react-test-renderer";
import { fail, ok, type Result } from "../../../../core/result/Result";
import { ListarPedidos } from "../../application/ListarPedidos";
import type {
  EstadoPedido,
  PaginaPedidos,
  PedidoResumen,
  TipoHistorial,
} from "../../domain/entities/Pedido";
import type {
  PedidosFallo,
  PedidosRepository,
} from "../../domain/repositories/PedidosRepository";
import { useHistorialPedidos } from "./useHistorialPedidos";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

type R = Result<PaginaPedidos, PedidosFallo>;

const pedido = (id: string): PedidoResumen => ({
  id,
  publicacionId: `pub-${id}`,
  titulo: `Pedido ${id}`,
  fotoUrl: null,
  total: 100,
  estado: "Pagado",
  creadoEn: "2026-12-01T00:00:00Z",
  contraparte: "ash",
  metodoPago: "Transferencia",
});

const pagina = (n: number, ids: string[], total: number): R =>
  ok({ items: ids.map(pedido), pagina: n, tamanoPagina: 2, total });

function repoControlado() {
  const llamadas: {
    tipo: TipoHistorial;
    estado: EstadoPedido | null;
    pagina: number;
    resolver: (r: R) => void;
  }[] = [];
  const repo: PedidosRepository = {
    listar: (tipo, estado, p) =>
      new Promise<R>((resolver) =>
        llamadas.push({ tipo, estado, pagina: p, resolver }),
      ),
  };
  const resolver = async (i: number, r: R) => {
    await act(async () => llamadas[i]!.resolver(r));
  };
  return { llamadas, resolver, listar: new ListarPedidos(repo) };
}

interface PropsSonda {
  listar: ListarPedidos;
  tipo: TipoHistorial;
  estado: EstadoPedido | null;
}

function montar(props: PropsSonda) {
  let actual!: ReturnType<typeof useHistorialPedidos>;
  function Sonda(p: PropsSonda) {
    actual = useHistorialPedidos(p.listar, p.tipo, p.estado);
    return null;
  }
  let renderer!: ReactTestRenderer;
  act(() => {
    renderer = create(React.createElement(Sonda, props));
  });
  return {
    vm: () => actual,
    cambiar: (p: PropsSonda) =>
      act(() => renderer.update(React.createElement(Sonda, p))),
  };
}

describe("useHistorialPedidos", () => {
  it("carga la primera página de compras y pagina con scroll infinito", async () => {
    const { llamadas, resolver, listar } = repoControlado();
    const { vm } = montar({ listar, tipo: "compras", estado: null });
    expect(vm().cargando).toBe(true);
    expect(llamadas[0]).toMatchObject({
      tipo: "compras",
      estado: null,
      pagina: 1,
    });

    await resolver(0, pagina(1, ["a", "b"], 3));
    expect(vm().cargando).toBe(false);
    expect(vm().items.map((p) => p.id)).toEqual(["a", "b"]);
    expect(vm().hayMas).toBe(true);

    act(() => vm().cargarMas());
    expect(vm().cargandoMas).toBe(true);
    act(() => vm().cargarMas()); // no duplica la petición
    expect(llamadas).toHaveLength(2);
    await resolver(1, pagina(2, ["c"], 3));
    expect(vm().items.map((p) => p.id)).toEqual(["a", "b", "c"]);
    expect(vm().hayMas).toBe(false);
  });

  it("reinicia al cambiar de pestaña o estado y descarta respuestas viejas", async () => {
    const { llamadas, resolver, listar } = repoControlado();
    const { vm, cambiar } = montar({ listar, tipo: "compras", estado: null });
    cambiar({ listar, tipo: "ventas", estado: "Enviado" });
    expect(llamadas[1]).toMatchObject({
      tipo: "ventas",
      estado: "Enviado",
      pagina: 1,
    });

    await resolver(0, pagina(1, ["vieja"], 1));
    expect(vm().cargando).toBe(true);
    await resolver(1, pagina(1, ["v1"], 1));
    expect(vm().items.map((p) => p.id)).toEqual(["v1"]);
  });

  it("marca la sesión expirada ante un 401", async () => {
    const { resolver, listar } = repoControlado();
    const { vm } = montar({ listar, tipo: "ventas", estado: null });
    await resolver(0, fail("sesion"));
    expect(vm().sesionExpirada).toBe(true);
    expect(vm().items).toEqual([]);
  });

  it("reintenta la primera página tras un error", async () => {
    const { llamadas, resolver, listar } = repoControlado();
    const { vm } = montar({ listar, tipo: "compras", estado: null });
    await resolver(0, fail("red"));
    expect(vm().error).toBe("red");
    expect(vm().sesionExpirada).toBe(false);

    act(() => vm().reintentar());
    expect(vm().cargando).toBe(true);
    expect(llamadas[1]).toMatchObject({ pagina: 1 });
    await resolver(1, pagina(1, ["a"], 1));
    expect(vm().error).toBeNull();
    expect(vm().items).toHaveLength(1);
  });

  it("reintenta la página siguiente si ya había resultados", async () => {
    const { llamadas, resolver, listar } = repoControlado();
    const { vm } = montar({ listar, tipo: "compras", estado: null });
    await resolver(0, pagina(1, ["a", "b"], 4));
    act(() => vm().cargarMas());
    await resolver(1, fail("servidor"));
    expect(vm().error).toBe("servidor");
    expect(vm().items).toHaveLength(2);

    act(() => vm().reintentar());
    expect(llamadas[2]).toMatchObject({ pagina: 2 });
  });
});
