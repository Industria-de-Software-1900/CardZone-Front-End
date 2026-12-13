import { act, create } from "react-test-renderer";
import React from "react";
import { fail, ok } from "../../../../core/result/Result";
import type { Notificacion } from "../../domain/entities/Notificacion";
import { useNotificaciones } from "./useNotificaciones";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const n = (id: string, leidaEn: string | null = null): Notificacion => ({
  id,
  tipo: "MensajeNuevo",
  titulo: id,
  texto: "t",
  enlace: null,
  creadaEn: "2026-12-01T10:00:00Z",
  leidaEn,
});

function montar(casos: Parameters<typeof useNotificaciones>[0]): {
  actual: () => ReturnType<typeof useNotificaciones>;
} {
  let valor!: ReturnType<typeof useNotificaciones>;
  function Prueba() {
    valor = useNotificaciones(casos);
    return null;
  }
  act(() => {
    create(React.createElement(Prueba));
  });
  return { actual: () => valor };
}

const esperar = () => act(async () => {});

describe("useNotificaciones", () => {
  const casosBase = () => ({
    listar: {
      ejecutar: jest.fn(async () =>
        ok({
          items: [n("a"), n("b", "2026-12-02T00:00:00Z")],
          pagina: 1,
          total: 2,
        }),
      ),
    },
    marcarLeida: { ejecutar: jest.fn(async () => ok(undefined)) },
    leerTodas: { ejecutar: jest.fn(async () => ok(undefined)) },
  });

  it("carga la lista y detecta que hay sin leer", async () => {
    const vm = montar(casosBase() as never);
    await esperar();
    expect(vm.actual().items).toHaveLength(2);
    expect(vm.actual().hayNoLeidas).toBe(true);
    expect(vm.actual().cargando).toBe(false);
  });

  it("marca una como leída al instante", async () => {
    const casos = casosBase();
    const vm = montar(casos as never);
    await esperar();
    await act(async () => {
      await vm.actual().marcarLeida(vm.actual().items[0] as Notificacion);
    });
    expect(casos.marcarLeida.ejecutar).toHaveBeenCalledWith("a");
    expect(vm.actual().hayNoLeidas).toBe(false);
  });

  it("si marcar falla, la deja sin leer y avisa", async () => {
    const casos = casosBase();
    casos.marcarLeida.ejecutar = jest.fn(async () =>
      fail({ tipo: "red" as const }),
    ) as never;
    const vm = montar(casos as never);
    await esperar();
    await act(async () => {
      await vm.actual().marcarLeida(vm.actual().items[0] as Notificacion);
    });
    expect(vm.actual().hayNoLeidas).toBe(true);
    expect(vm.actual().errorAccion).toBeDefined();
  });

  it("«Marcar todas» deja todo leído", async () => {
    const vm = montar(casosBase() as never);
    await esperar();
    await act(async () => {
      await vm.actual().leerTodas();
    });
    expect(vm.actual().hayNoLeidas).toBe(false);
  });

  it("muestra el error de la primera página", async () => {
    const casos = casosBase();
    casos.listar.ejecutar = jest.fn(async () =>
      fail({ tipo: "red" as const }),
    ) as never;
    const vm = montar(casos as never);
    await esperar();
    expect(vm.actual().error).toEqual({ tipo: "red" });
  });
});
