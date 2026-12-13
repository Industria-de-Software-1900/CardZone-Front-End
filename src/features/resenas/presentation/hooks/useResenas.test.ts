import React from "react";
import { act, create } from "react-test-renderer";
import { fail, ok } from "../../../../core/result/Result";
import { CalificarPedido, ListarResenas } from "../../application/CasosResenas";
import {
  etiquetaEstrellas,
  type Resena,
  textoPromedio,
  validarResena,
} from "../../domain/Resena";
import type { ResenasRepository } from "../../domain/ResenasRepository";
import type { DependenciasResenas } from "../DependenciasResenas";
import { useCalificarPedido, useResenasUsuario } from "./useResenas";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const resena = (id: string): Resena => ({
  id,
  estrellas: 5,
  comentario: "",
  rol: "Vendedor",
  creadoEn: null,
  autor: { id: "a", nombre: "ana", fotoUrl: null },
});

function crearDeps(cambios: Partial<ResenasRepository> = {}) {
  const enviadas: [string, number, string][] = [];
  const repo: ResenasRepository = {
    calificar: async (p, e, c) => {
      enviadas.push([p, e, c]);
      return ok(undefined);
    },
    listar: async (_u, pagina) =>
      ok({
        items: pagina === 1 ? [resena("r1"), resena("r2")] : [resena("r3")],
        pagina,
        tamanoPagina: 2,
        total: 3,
      }),
    ...cambios,
  };
  const deps: DependenciasResenas = {
    calificarPedido: new CalificarPedido(repo),
    listarResenas: new ListarResenas(repo),
  };
  return { deps, enviadas };
}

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

describe("Resena (dominio)", () => {
  it("valida estrellas y largo del comentario", () => {
    expect(validarResena(0, "")).toBe("Elige de 1 a 5 estrellas.");
    expect(validarResena(6, "")).toBe("Elige de 1 a 5 estrellas.");
    expect(validarResena(5, "x".repeat(501))).toMatch(/500/);
    expect(validarResena(3, "ok")).toBeNull();
    expect(etiquetaEstrellas(5)).toBe("Excelente");
    expect(textoPromedio(null)).toBe("Sin calificaciones");
    expect(textoPromedio(4.25)).toBe("4.3");
  });
});

describe("useCalificarPedido", () => {
  it("sin estrellas no envía; con estrellas envía y cierra el formulario", async () => {
    const { deps, enviadas } = crearDeps();
    const f = await montarHook(() => useCalificarPedido(deps, "p1"));

    await act(() => f.actual.enviar());
    expect(enviadas).toHaveLength(0);
    expect(f.actual.error).toBe("Elige de 1 a 5 estrellas.");

    await act(async () => {
      f.actual.elegirEstrellas(4);
      f.actual.setComentario("Muy amable");
    });
    await act(() => f.actual.enviar());
    expect(enviadas).toEqual([["p1", 4, "Muy amable"]]);
    expect(f.actual.enviado).toBe(true);
    expect(f.actual.error).toBeNull();
  });

  it("si ya lo calificó, cierra el formulario con el aviso", async () => {
    const { deps } = crearDeps({
      calificar: async () => fail({ tipo: "ya-calificado" }),
    });
    const f = await montarHook(() => useCalificarPedido(deps, "p1"));
    await act(async () => f.actual.elegirEstrellas(5));
    await act(() => f.actual.enviar());
    expect(f.actual.enviado).toBe(true);
    expect(f.actual.error).toBe("Ya calificaste este pedido.");
  });

  it("un error de red deja el formulario para reintentar", async () => {
    const { deps } = crearDeps({
      calificar: async () => fail({ tipo: "red" }),
    });
    const f = await montarHook(() => useCalificarPedido(deps, "p1"));
    await act(async () => f.actual.elegirEstrellas(3));
    await act(() => f.actual.enviar());
    expect(f.actual.enviado).toBe(false);
    expect(f.actual.error).toMatch(/conexión/);
  });
});

describe("useResenasUsuario", () => {
  it("carga la primera página y 'Ver más' trae la siguiente", async () => {
    const { deps } = crearDeps();
    const r = await montarHook(() => useResenasUsuario(deps, "u1"));
    expect(r.actual.items.map((x) => x.id)).toEqual(["r1", "r2"]);
    expect(r.actual.hayMas).toBe(true);

    await act(async () => r.actual.cargarMas());
    expect(r.actual.items.map((x) => x.id)).toEqual(["r1", "r2", "r3"]);
    expect(r.actual.hayMas).toBe(false);
  });
});
