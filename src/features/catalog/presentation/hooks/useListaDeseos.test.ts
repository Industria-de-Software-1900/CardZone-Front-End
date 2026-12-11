import React from "react";
import { act, create, ReactTestRenderer } from "react-test-renderer";
import type { ListaDeseosRepository } from "../../domain/repositories/PublicacionesRepository";
import { useListaDeseos } from "./useListaDeseos";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

class ListaFalsa implements ListaDeseosRepository {
  ids = new Set<string>();
  async contiene(id: string) {
    return this.ids.has(id);
  }
  async alternar(id: string) {
    if (this.ids.has(id)) this.ids.delete(id);
    else this.ids.add(id);
    return this.ids.has(id);
  }
}

function montar(repo: ListaDeseosRepository, id = "p1") {
  let actual!: ReturnType<typeof useListaDeseos>;
  let renderer!: ReactTestRenderer;
  const Prueba = ({ pid }: { pid: string }) => {
    actual = useListaDeseos(repo, pid);
    return null;
  };
  act(() => {
    renderer = create(React.createElement(Prueba, { pid: id }));
  });
  return {
    hook: () => actual,
    cambiarId: (pid: string) =>
      act(() => renderer.update(React.createElement(Prueba, { pid }))),
    desmontar: () => act(() => renderer.unmount()),
  };
}

describe("useListaDeseos", () => {
  it("carga si la publicación ya estaba en la lista", async () => {
    const repo = new ListaFalsa();
    repo.ids.add("p1");
    const h = montar(repo);
    await act(async () => {});
    expect(h.hook().enLista).toBe(true);
    h.desmontar();
  });

  it("agrega y quita, con cambio inmediato antes de guardar", async () => {
    let terminar!: () => void;
    const repo = new ListaFalsa();
    const lento: ListaDeseosRepository = {
      contiene: (id) => repo.contiene(id),
      alternar: (id) =>
        new Promise((r) => {
          terminar = () => void repo.alternar(id).then(r);
        }),
    };
    const h = montar(lento);
    await act(async () => {});
    expect(h.hook().enLista).toBe(false);

    let promesa!: Promise<void>;
    act(() => {
      promesa = h.hook().alternar();
    });
    expect(h.hook().enLista).toBe(true); // ya se ve marcado
    await act(async () => {
      terminar();
      await promesa;
    });
    expect(h.hook().enLista).toBe(true);
    expect(repo.ids.has("p1")).toBe(true);

    act(() => {
      promesa = h.hook().alternar();
    });
    await act(async () => {
      terminar();
      await promesa;
    });
    expect(h.hook().enLista).toBe(false);
    h.desmontar();
  });

  it("si lo guardado no coincide, muestra lo que quedó guardado", async () => {
    const repo: ListaDeseosRepository = {
      contiene: async () => false,
      alternar: async () => false, // p. ej. falló al guardar
    };
    const h = montar(repo);
    await act(async () => {});
    await act(async () => h.hook().alternar());
    expect(h.hook().enLista).toBe(false);
    h.desmontar();
  });

  it("al cambiar de publicación consulta la nueva", async () => {
    const repo = new ListaFalsa();
    repo.ids.add("p2");
    const h = montar(repo, "p1");
    await act(async () => {});
    expect(h.hook().enLista).toBe(false);
    h.cambiarId("p2");
    await act(async () => {});
    expect(h.hook().enLista).toBe(true);
    h.desmontar();
  });

  it("no actualiza el estado si la pantalla ya se cerró", async () => {
    let responder!: (v: boolean) => void;
    const repo: ListaDeseosRepository = {
      contiene: () => new Promise((r) => (responder = r)),
      alternar: async () => true,
    };
    const errores = jest.spyOn(console, "error").mockImplementation(() => {});
    const h = montar(repo);
    h.desmontar();
    await act(async () => responder(true));
    expect(errores).not.toHaveBeenCalled();
    errores.mockRestore();
  });
});
