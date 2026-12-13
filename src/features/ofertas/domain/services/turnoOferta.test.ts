import { AHORA, COMPRADOR, oferta, VENDEDOR } from "../../testing/dobles";
import {
  accionesDeOferta,
  autorDelMontoActual,
  estadoVigente,
  etiquetaEstadoOferta,
} from "./turnoOferta";

describe("accionesDeOferta (control de permisos)", () => {
  it("una oferta pendiente solo la responde el vendedor", () => {
    const o = oferta();
    expect(accionesDeOferta(o, VENDEDOR, AHORA)).toMatchObject({
      rol: "vendedor",
      puedeResponder: true,
      esperandoA: "vendedor",
    });
    expect(accionesDeOferta(o, COMPRADOR, AHORA)).toMatchObject({
      rol: "comprador",
      puedeResponder: false,
      esperandoA: "vendedor",
    });
  });

  it("una contraoferta solo la responde el comprador", () => {
    const o = oferta({ estado: "Contraofertada" });
    expect(accionesDeOferta(o, COMPRADOR, AHORA).puedeResponder).toBe(true);
    expect(accionesDeOferta(o, VENDEDOR, AHORA).puedeResponder).toBe(false);
  });

  it("alguien ajeno o sin sesión no puede responder", () => {
    const o = oferta();
    expect(accionesDeOferta(o, "otro", AHORA)).toMatchObject({
      rol: null,
      puedeResponder: false,
    });
    expect(accionesDeOferta(o, null, AHORA).puedeResponder).toBe(false);
  });

  it.each(["Aceptada", "Rechazada", "Vencida"] as const)(
    "una oferta %s ya no se responde",
    (estado) => {
      const o = oferta({ estado });
      for (const yo of [COMPRADOR, VENDEDOR]) {
        expect(accionesDeOferta(o, yo, AHORA)).toMatchObject({
          puedeResponder: false,
          esperandoA: null,
        });
      }
    },
  );

  it("una oferta abierta con el plazo vencido se trata como vencida", () => {
    const o = oferta({ venceEn: "2026-12-12T11:59:59.000Z" });
    expect(estadoVigente(o, AHORA)).toBe("Vencida");
    expect(accionesDeOferta(o, VENDEDOR, AHORA).puedeResponder).toBe(false);
  });

  it("solo el comprador va al pago de una oferta aceptada, haya o no pedido", () => {
    const aceptada = oferta({ estado: "Aceptada", pedidoId: "p1" });
    expect(accionesDeOferta(aceptada, COMPRADOR, AHORA).puedeIrAlPago).toBe(
      true,
    );
    expect(accionesDeOferta(aceptada, VENDEDOR, AHORA).puedeIrAlPago).toBe(
      false,
    );
    const sinPedido = oferta({ estado: "Aceptada", pedidoId: null });
    expect(accionesDeOferta(sinPedido, COMPRADOR, AHORA).puedeIrAlPago).toBe(
      true,
    );
    expect(accionesDeOferta(sinPedido, VENDEDOR, AHORA).puedeIrAlPago).toBe(
      false,
    );
    const pendiente = oferta({ estado: "Pendiente" });
    expect(accionesDeOferta(pendiente, COMPRADOR, AHORA).puedeIrAlPago).toBe(
      false,
    );
  });
});

describe("autor y etiqueta", () => {
  it("el autor del monto actual sale de la última ronda", () => {
    expect(autorDelMontoActual(oferta())).toBe("comprador");
    const contra = oferta({
      rondas: [
        { autorId: COMPRADOR, monto: 900, creadaEn: "2026-12-12T10:00:00Z" },
        { autorId: VENDEDOR, monto: 1100, creadaEn: "2026-12-12T11:00:00Z" },
      ],
    });
    expect(autorDelMontoActual(contra)).toBe("vendedor");
  });

  it("cada estado tiene texto propio (el color no es la única señal)", () => {
    expect(etiquetaEstadoOferta("Contraofertada")).toEqual({
      texto: "Contraoferta",
      tono: "enCurso",
    });
    expect(etiquetaEstadoOferta("Aceptada").tono).toBe("exito");
    expect(etiquetaEstadoOferta("Rechazada").tono).toBe("problema");
  });
});
