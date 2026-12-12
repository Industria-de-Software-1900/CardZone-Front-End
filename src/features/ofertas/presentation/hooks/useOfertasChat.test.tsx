import React from "react";
import { act, create } from "react-test-renderer";
import {
  AceptarOferta,
  Contraofertar,
  ListarOfertasDeConversacion,
  RechazarOferta,
} from "../../application/CasosOfertas";
import { AHORA, COMPRADOR, OfertasFalso, VENDEDOR } from "../../testing/dobles";
import { useOfertasChat, type CasosOfertasChat } from "./useOfertasChat";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

async function montar(miId: string, repo = new OfertasFalso()) {
  const reloj = () => AHORA;
  const casos: CasosOfertasChat = {
    listarDeConversacion: new ListarOfertasDeConversacion(repo),
    aceptar: new AceptarOferta(repo, reloj),
    rechazar: new RechazarOferta(repo, reloj),
    contraofertar: new Contraofertar(repo, reloj),
  };
  let avisar: () => void = () => {};
  const suscribir = (alCambiar: () => void) => {
    avisar = alCambiar;
    return () => {
      avisar = () => {};
    };
  };
  let ultimo!: ReturnType<typeof useOfertasChat>;
  function Sonda() {
    ultimo = useOfertasChat("c1", casos, miId, suscribir);
    return null;
  }
  await act(async () => {
    create(<Sonda />);
  });
  return { repo, vm: () => ultimo, avisar: () => avisar() };
}

describe("useOfertasChat", () => {
  it("carga las ofertas de la conversación", async () => {
    const { vm } = await montar(VENDEDOR);
    expect(vm().ofertas.get("o1")?.estado).toBe("Pendiente");
  });

  it("aceptar actualiza el estado y deja el pedido", async () => {
    const { vm } = await montar(VENDEDOR);
    await act(async () => {
      await vm().responder(vm().ofertas.get("o1")!, "aceptar");
    });
    expect(vm().ofertas.get("o1")).toMatchObject({
      estado: "Aceptada",
      pedidoId: "p1",
    });
  });

  it("un doble toque no envía dos respuestas", async () => {
    const { vm, repo } = await montar(VENDEDOR);
    repo.retener = true;
    const o = vm().ofertas.get("o1")!;
    let segunda!: Awaited<ReturnType<ReturnType<typeof vm>["responder"]>>;
    await act(async () => {
      const primera = vm().responder(o, "aceptar");
      segunda = await vm().responder(o, "aceptar");
      repo.liberar();
      await primera;
    });
    expect(segunda.ok).toBe(false);
    expect(repo.llamadas.filter((l) => l.startsWith("aceptar"))).toEqual([
      "aceptar:o1",
    ]);
    expect(repo.pedidosCreados).toBe(1);
  });

  it("un monto inválido se devuelve para mostrarlo bajo el campo", async () => {
    const { vm } = await montar(VENDEDOR);
    let r!: Awaited<ReturnType<ReturnType<typeof vm>["responder"]>>;
    await act(async () => {
      r = await vm().responder(vm().ofertas.get("o1")!, "contraofertar", "50");
    });
    expect(r).toMatchObject({ ok: false, delMonto: true });
    expect(vm().error).toBeNull();
  });

  it("ante un 409 recarga la oferta y muestra el motivo", async () => {
    const { vm, repo } = await montar(VENDEDOR);
    repo.falloSiguiente = {
      tipo: "conflicto",
      codigo: "OfertaResuelta",
      mensaje: "Esta oferta ya fue respondida.",
    };
    repo.ofertas[0] = { ...repo.ofertas[0], estado: "Rechazada" };
    await act(async () => {
      await vm().responder(
        { ...repo.ofertas[0], estado: "Pendiente" },
        "aceptar",
      );
    });
    expect(vm().error).toBe("Esta oferta ya fue respondida.");
    expect(vm().ofertas.get("o1")?.estado).toBe("Rechazada");
  });

  it("recarga cuando llega un mensaje de oferta por el hub", async () => {
    const { vm, repo, avisar } = await montar(COMPRADOR);
    repo.ofertas[0] = {
      ...repo.ofertas[0],
      estado: "Contraofertada",
      montoActual: 1100,
    };
    await act(async () => {
      avisar();
    });
    expect(vm().ofertas.get("o1")).toMatchObject({
      estado: "Contraofertada",
      montoActual: 1100,
    });
  });
});
