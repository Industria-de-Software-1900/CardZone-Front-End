import React from "react";
import { act, create, ReactTestRenderer } from "react-test-renderer";
import { fail, ok, type Result } from "../../../../core/result/Result";
import { ObtenerPortada } from "../../application/ObtenerPortada";
import type { SeccionPortada } from "../../domain/entities/Portada";
import type { PortadaFallo } from "../../domain/errors/PortadaFallo";
import { anuncioDePrueba } from "../../testing";
import { usePortada } from "./usePortada";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

type Respuesta = Result<SeccionPortada[], PortadaFallo>;

function montar() {
  const pendientes: ((r: Respuesta) => void)[] = [];
  const caso = {
    ejecutar: () =>
      new Promise<Respuesta>((resolver) => pendientes.push(resolver)),
  } as unknown as ObtenerPortada;
  let actual!: ReturnType<typeof usePortada>;
  let renderer!: ReactTestRenderer;
  const Prueba = () => {
    actual = usePortada(caso);
    return null;
  };
  act(() => {
    renderer = create(React.createElement(Prueba));
  });
  return {
    hook: () => actual,
    resolver: (i: number, r: Respuesta) =>
      act(async () => {
        pendientes[i]?.(r);
      }),
    llamadas: () => pendientes.length,
    desmontar: () => act(() => renderer.unmount()),
  };
}

const seccion = (id: number, n: number, fallo = false): SeccionPortada => ({
  categoria: { id, nombre: `Cat ${id}` },
  anuncios: Array.from({ length: n }, (_, i) => anuncioDePrueba(`${id}-${i}`)),
  fallo,
});

describe("usePortada", () => {
  it("muestra «cargando» hasta recibir las secciones", async () => {
    const m = montar();
    expect(m.hook().cargando).toBe(true);

    await m.resolver(0, ok([seccion(1, 2)]));

    expect(m.hook().cargando).toBe(false);
    expect(m.hook().secciones).toHaveLength(1);
    expect(m.hook().vacia).toBe(false);
    m.desmontar();
  });

  it("oculta las secciones sin anuncios y conserva las que fallaron", async () => {
    const m = montar();
    await m.resolver(
      0,
      ok([seccion(1, 0), seccion(2, 3), seccion(3, 0, true)]),
    );
    expect(m.hook().secciones.map((s) => s.categoria.id)).toEqual([2, 3]);
    m.desmontar();
  });

  it("si no hay ningún anuncio queda en estado vacío", async () => {
    const m = montar();
    await m.resolver(0, ok([seccion(1, 0), seccion(2, 0)]));
    expect(m.hook().vacia).toBe(true);
    expect(m.hook().error).toBeUndefined();
    m.desmontar();
  });

  it("muestra el error y reintentar vuelve a pedir", async () => {
    const m = montar();
    await m.resolver(0, fail({ tipo: "red" }));
    expect(m.hook().error).toMatch(/Sin conexión/);
    expect(m.hook().vacia).toBe(false);

    act(() => m.hook().reintentar());
    expect(m.llamadas()).toBe(2);
    expect(m.hook().cargando).toBe(true);

    await m.resolver(1, ok([seccion(1, 1)]));
    expect(m.hook().error).toBeUndefined();
    m.desmontar();
  });
});
