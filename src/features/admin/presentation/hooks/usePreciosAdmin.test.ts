import React from "react";
import { act, create } from "react-test-renderer";
import { fail, ok } from "../../../../core/result/Result";
import {
  ActualizarPrecio,
  ListarPrecios,
  ObtenerNombresAdministradores,
} from "../../application/CasosPrecios";
import type { CambioPrecio, PrecioConfigurable } from "../../domain/Precio";
import type { PreciosRepository } from "../../domain/PreciosRepository";
import type { DependenciasAdmin } from "../DependenciasAdmin";
import { usePreciosAdmin } from "./usePreciosAdmin";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const HOY = () => new Date(2026, 11, 12, 10);

const PRECIO: PrecioConfigurable = {
  clave: "destacado.3d",
  moneda: "HNL",
  vigente: {
    monto: 40,
    vigenteDesde: new Date(2026, 0, 1),
    creadoPor: "a1",
    estado: "Vigente",
  },
  historial: [],
};

function crearDeps(cambios: Partial<PreciosRepository> = {}) {
  const guardados: CambioPrecio[] = [];
  let listados = 0;
  const repo: PreciosRepository = {
    listar: async () => {
      listados++;
      return ok([PRECIO]);
    },
    actualizar: async (c) => {
      guardados.push(c);
      return ok({ programado: c.vigenteDesde !== null });
    },
    nombresAdministradores: async () => ok({ a1: "ana_admin" }),
    ...cambios,
  };
  const deps: DependenciasAdmin = {
    listarPrecios: new ListarPrecios(repo),
    actualizarPrecio: new ActualizarPrecio(repo),
    nombresAdministradores: new ObtenerNombresAdministradores(repo),
  };
  return { deps, guardados, listados: () => listados };
}

/** Monta el hook y devuelve una referencia a su último valor. */
async function montarHook<T>(usar: () => T) {
  const ref: { actual: T } = { actual: undefined as T };
  function Sonda() {
    ref.actual = usar();
    return null;
  }
  await act(async () => {
    create(React.createElement(Sonda));
  });
  return ref;
}

const montar = (deps: DependenciasAdmin) =>
  montarHook(() => usePreciosAdmin(deps, HOY));

describe("usePreciosAdmin", () => {
  it("carga precios y nombra a quien hizo cada cambio", async () => {
    const { deps } = crearDeps();
    const vm = await montar(deps);
    expect(vm.actual.precios).toEqual([PRECIO]);
    expect(vm.actual.autor("A1")).toBe("por ana_admin");
    expect(vm.actual.autor("otro")).toBe("por un administrador");
    expect(vm.actual.autor(null)).toBe("precio inicial");
  });

  it("si no se pueden leer los administradores, igual carga los precios", async () => {
    const { deps } = crearDeps({
      nombresAdministradores: async () => fail({ tipo: "sin-permiso" }),
    });
    const vm = await montar(deps);
    expect(vm.actual.precios).toHaveLength(1);
    expect(vm.actual.autor("a1")).toBe("por un administrador");
  });

  it("editar propone el monto vigente y la fecha de hoy", async () => {
    const { deps } = crearDeps();
    const vm = await montar(deps);
    await act(async () => vm.actual.editar(PRECIO));
    expect(vm.actual.form).toMatchObject({
      monto: "40.00",
      fecha: "2026-12-12",
    });
  });

  it("valida, pide confirmación y guarda; luego recarga la tabla", async () => {
    const { deps, guardados, listados } = crearDeps();
    const vm = await montar(deps);
    await act(async () => vm.actual.editar(PRECIO));

    await act(async () => vm.actual.cambiar("monto", "0"));
    await act(async () => vm.actual.revisar());
    expect(vm.actual.errores.monto).toBeDefined();
    expect(vm.actual.porConfirmar).toBeNull();

    await act(async () => vm.actual.cambiar("monto", "55.50"));
    await act(async () => vm.actual.revisar());
    expect(vm.actual.porConfirmar).toEqual({
      clave: "destacado.3d",
      monto: 55.5,
      vigenteDesde: null,
    });
    expect(guardados).toHaveLength(0);

    await act(() => vm.actual.confirmar());
    expect(guardados).toHaveLength(1);
    expect(vm.actual.form).toBeNull();
    expect(vm.actual.aviso).toBe("Precio actualizado.");
    expect(listados()).toBe(2);
  });

  it("con fecha futura avisa que quedó programado; cancelar no guarda", async () => {
    const { deps, guardados } = crearDeps();
    const vm = await montar(deps);
    await act(async () => vm.actual.editar(PRECIO));
    await act(async () => vm.actual.cambiar("fecha", "2026-12-20"));
    await act(async () => vm.actual.revisar());
    await act(async () => vm.actual.cancelarConfirmacion());
    expect(guardados).toHaveLength(0);
    expect(vm.actual.form).not.toBeNull();

    await act(async () => vm.actual.revisar());
    await act(() => vm.actual.confirmar());
    expect(vm.actual.aviso).toBe(
      "Precio programado. Aplicará desde la fecha indicada.",
    );
  });

  it("muestra el error del servidor y mantiene el formulario", async () => {
    const { deps } = crearDeps({
      actualizar: async () =>
        fail({ tipo: "rechazado", mensaje: "Ya hay un precio con esa fecha." }),
    });
    const vm = await montar(deps);
    await act(async () => vm.actual.editar(PRECIO));
    await act(async () => vm.actual.revisar());
    await act(() => vm.actual.confirmar());
    expect(vm.actual.errorGuardar).toBe("Ya hay un precio con esa fecha.");
    expect(vm.actual.form).not.toBeNull();
  });

  it("403 al listar marca sin permiso", async () => {
    const { deps } = crearDeps({
      listar: async () => fail({ tipo: "sin-permiso" }),
    });
    const vm = await montar(deps);
    expect(vm.actual.sinPermiso).toBe(true);
    expect(vm.actual.mensajeError).toBe(
      "Solo los administradores pueden gestionar los precios.",
    );
  });
});
