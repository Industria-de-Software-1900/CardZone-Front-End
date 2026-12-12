import React from "react";
import { act, create } from "react-test-renderer";
import { HacerOferta } from "../../application/CasosOfertas";
import { OfertasFalso } from "../../testing/dobles";
import { useHacerOferta } from "./useHacerOferta";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

async function montar(repo = new OfertasFalso([])) {
  const caso = new HacerOferta(repo);
  let ultimo!: ReturnType<typeof useHacerOferta>;
  function Sonda() {
    ultimo = useHacerOferta(caso, "a1", 1200);
    return null;
  }
  await act(async () => {
    create(<Sonda />);
  });
  return { repo, vm: () => ultimo };
}

describe("useHacerOferta", () => {
  it("valida al salir del campo", async () => {
    const { vm } = await montar();
    act(() => vm().cambiarMonto("100"));
    act(() => vm().alSalir());
    expect(vm().errorMonto).toBe("La oferta mínima es L 600.00.");
    // Tras el error se revalida mientras escribe.
    act(() => vm().cambiarMonto("900"));
    expect(vm().errorMonto).toBeNull();
  });

  it("no envía un monto inválido", async () => {
    const { vm, repo } = await montar();
    act(() => vm().cambiarMonto("1500"));
    await act(async () => {
      await vm().enviar();
    });
    expect(vm().errorMonto).toContain("menor al precio publicado");
    expect(repo.llamadas).toEqual([]);
  });

  it("al enviar queda la confirmación y el chat de la oferta", async () => {
    const { vm, repo } = await montar();
    act(() => vm().cambiarMonto("900"));
    await act(async () => {
      await vm().enviar();
    });
    expect(repo.llamadas).toEqual(["crear:a1:900"]);
    expect(vm()).toMatchObject({ enviada: true, conversacionId: "c1" });
  });

  it("un doble toque crea una sola oferta", async () => {
    const { vm, repo } = await montar();
    repo.retener = true;
    act(() => vm().cambiarMonto("900"));
    await act(async () => {
      const primera = vm().enviar();
      await vm().enviar();
      repo.liberar();
      await primera;
    });
    expect(repo.llamadas).toEqual(["crear:a1:900"]);
  });

  it("con una oferta ya en curso ofrece ir a ese chat", async () => {
    const { vm, repo } = await montar();
    repo.falloSiguiente = {
      tipo: "conflicto",
      codigo: "OfertaActivaExistente",
      mensaje:
        "Ya tiene una oferta en curso para este anuncio. Revísela en el chat.",
      conversacionId: "c9",
    };
    act(() => vm().cambiarMonto("900"));
    await act(async () => {
      await vm().enviar();
    });
    expect(vm()).toMatchObject({
      enviada: false,
      conversacionId: "c9",
      errorGeneral:
        "Ya tiene una oferta en curso para este anuncio. Revísela en el chat.",
    });
  });

  it("si la sesión expiró lo avisa", async () => {
    const { vm, repo } = await montar();
    repo.falloSiguiente = { tipo: "sesion" };
    act(() => vm().cambiarMonto("900"));
    await act(async () => {
      await vm().enviar();
    });
    expect(vm().sesionExpirada).toBe(true);
  });
});
