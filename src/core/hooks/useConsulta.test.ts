import React from "react";
import { act, create, ReactTestRenderer } from "react-test-renderer";
import { fail, ok, type Result } from "../result/Result";
import { formatearPrecio } from "../format/moneda";
import { useConsulta } from "./useConsulta";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

type R = Result<string, string>;

function montar(consultar: () => Promise<R>) {
  let actual!: ReturnType<typeof useConsulta<string, string>>;
  let renderer!: ReactTestRenderer;
  const Prueba = ({ c }: { c: () => Promise<R> }) => {
    actual = useConsulta(c);
    return null;
  };
  act(() => {
    renderer = create(React.createElement(Prueba, { c: consultar }));
  });
  return {
    hook: () => actual,
    cambiar: (c: () => Promise<R>) =>
      act(() => renderer.update(React.createElement(Prueba, { c }))),
    desmontar: () => act(() => renderer.unmount()),
  };
}

describe("useConsulta", () => {
  it("pasa de cargando a datos", async () => {
    const { hook, desmontar } = montar(async () => ok("hola"));
    expect(hook().cargando).toBe(true);
    await act(async () => {});
    expect(hook()).toMatchObject({
      cargando: false,
      datos: "hola",
      error: null,
    });
    desmontar();
  });

  it("expone el error y permite recargar", async () => {
    let intentos = 0;
    const { hook, desmontar } = montar(async () =>
      ++intentos === 1 ? fail("red") : ok("listo"),
    );
    await act(async () => {});
    expect(hook().error).toBe("red");

    await act(async () => hook().recargar());
    expect(hook()).toMatchObject({ datos: "listo", error: null });
    desmontar();
  });

  it("ignora la respuesta de una consulta reemplazada", async () => {
    let resolverVieja!: (r: R) => void;
    const { hook, cambiar, desmontar } = montar(
      () => new Promise<R>((r) => (resolverVieja = r)),
    );
    cambiar(async () => ok("nueva"));
    await act(async () => {});
    await act(async () => resolverVieja(ok("vieja")));
    expect(hook().datos).toBe("nueva");
    desmontar();
  });
});

describe("formatearPrecio", () => {
  it("formatea lempiras y anuncios solo trade", () => {
    expect(formatearPrecio(0)).toBe("L. 0.00");
    expect(formatearPrecio(1250.5)).toBe("L. 1,250.50");
    expect(formatearPrecio(null)).toBe("Solo trade");
  });
});
