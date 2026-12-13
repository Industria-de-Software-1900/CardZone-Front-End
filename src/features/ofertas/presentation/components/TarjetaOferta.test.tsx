import React from "react";
import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { AHORA, COMPRADOR, oferta, VENDEDOR } from "../../testing/dobles";
import type { Oferta } from "../../domain/entities/Oferta";
import { TarjetaOferta } from "./TarjetaOferta";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const plano = (hijos: unknown): string =>
  Array.isArray(hijos) ? hijos.map(plano).join("") : String(hijos ?? "");

function montar(o: Oferta, miId: string, procesando = false) {
  const eventos: string[] = [];
  let r!: ReactTestRenderer;
  act(() => {
    r = create(
      <TarjetaOferta
        oferta={o}
        miId={miId}
        nombreInterlocutor={miId === VENDEDOR ? "ana_hn" : "cartas_hn"}
        ahora={AHORA}
        procesando={procesando}
        onAceptar={() => eventos.push("aceptar")}
        onRechazar={() => eventos.push("rechazar")}
        onContraofertar={() => eventos.push("contraofertar")}
        onIrAlPago={(o) => eventos.push(`pago:${o.pedidoId ?? "sin-pedido"}`)}
      />,
    );
  });
  const textos = () =>
    r.root.findAllByType("Text" as never).map((t) => plano(t.props.children));
  const boton = (etiqueta: string) =>
    r.root
      .findAll(
        (n) =>
          n.props.accessibilityLabel === etiqueta &&
          typeof n.props.onPress === "function",
      )
      .at(0);
  return { eventos, textos, boton };
}

describe("TarjetaOferta", () => {
  it("muestra producto, precio publicado, monto, autor y estado", () => {
    const { textos } = montar(oferta(), VENDEDOR);
    expect(textos()).toEqual(
      expect.arrayContaining([
        "Oferta",
        "Pendiente",
        "Charizard Base Set",
        "L 1,200.00",
        "Ofrecido por ana_hn",
        "L 900.00",
      ]),
    );
  });

  it("el vendedor con el turno ve Aceptar, Rechazar y Contraoferta", () => {
    const { boton, eventos } = montar(oferta(), VENDEDOR);
    act(() => boton("Aceptar")!.props.onPress());
    act(() => boton("Rechazar")!.props.onPress());
    act(() => boton("Contraoferta")!.props.onPress());
    expect(eventos).toEqual(["aceptar", "rechazar", "contraofertar"]);
  });

  it("el comprador no ve las acciones del vendedor", () => {
    const { boton, textos } = montar(oferta(), COMPRADOR);
    expect(boton("Aceptar")).toBeUndefined();
    expect(boton("Rechazar")).toBeUndefined();
    expect(boton("Contraoferta")).toBeUndefined();
    expect(textos()).toContain("Esperando respuesta de cartas_hn.");
    expect(textos()).toContain("Ofrecido por Usted");
  });

  it("ante una contraoferta, el comprador puede responder", () => {
    const contra = oferta({
      estado: "Contraofertada",
      montoActual: 1100,
      rondas: [
        { autorId: COMPRADOR, monto: 900, creadaEn: "2026-12-12T10:00:00Z" },
        { autorId: VENDEDOR, monto: 1100, creadaEn: "2026-12-12T11:00:00Z" },
      ],
    });
    const comprador = montar(contra, COMPRADOR);
    expect(comprador.textos()).toEqual(
      expect.arrayContaining([
        "Contraoferta",
        "Contraoferta de cartas_hn",
        "L 1,100.00",
      ]),
    );
    expect(comprador.boton("Aceptar")).toBeDefined();
    expect(montar(contra, VENDEDOR).boton("Aceptar")).toBeUndefined();
  });

  it("mientras procesa, los botones quedan deshabilitados", () => {
    const { boton } = montar(oferta(), VENDEDOR, true);
    expect(boton("Rechazar")!.props.disabled).toBe(true);
    expect(boton("Contraoferta")!.props.disabled).toBe(true);
    expect(boton("Procesando respuesta")!.props.disabled).toBe(true);
  });

  it("una oferta rechazada no muestra acciones a nadie", () => {
    for (const yo of [COMPRADOR, VENDEDOR]) {
      const { boton, textos } = montar(oferta({ estado: "Rechazada" }), yo);
      expect(boton("Aceptar")).toBeUndefined();
      expect(textos()).toContain(
        "La oferta fue rechazada. Ya no se puede responder.",
      );
    }
  });

  it("aceptada con pedido: el comprador va a verlo; el vendedor no", () => {
    const aceptada = oferta({ estado: "Aceptada", pedidoId: "p1" });
    const comprador = montar(aceptada, COMPRADOR);
    act(() => comprador.boton("Ver pedido")!.props.onPress());
    expect(comprador.eventos).toEqual(["pago:p1"]);
    expect(montar(aceptada, VENDEDOR).boton("Ir al pago")).toBeUndefined();
  });

  it("aceptada sin pedido: el comprador va al pago para crearlo", () => {
    const aceptada = oferta({ estado: "Aceptada", pedidoId: null });
    const comprador = montar(aceptada, COMPRADOR);
    act(() => comprador.boton("Ir al pago")!.props.onPress());
    expect(comprador.eventos).toEqual(["pago:sin-pedido"]);
  });
});
