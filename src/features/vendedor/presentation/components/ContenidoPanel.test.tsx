import React from "react";
import { act, create, ReactTestRenderer } from "react-test-renderer";
import type { ResumenVendedor } from "../../domain/entities/ResumenVendedor";
import { ContenidoPanel } from "./ContenidoPanel";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const RESUMEN: ResumenVendedor = {
  ventasMes: { mes: "2026-12", cantidad: 3, monto: 4500 },
  porCobrar: { cantidad: 1, monto: 1200.5 },
  acciones: [
    { tipo: "ComprobantesPorConfirmar", cantidad: 0 },
    { tipo: "PedidosPorEnviar", cantidad: 2 },
    { tipo: "OfertasSinResponder", cantidad: 1 },
  ],
};

function montar(
  props: Partial<React.ComponentProps<typeof ContenidoPanel>> = {},
) {
  const abiertas: string[] = [];
  let reintentos = 0;
  let renderer!: ReactTestRenderer;
  act(() => {
    renderer = create(
      <ContenidoPanel
        cargando={false}
        datos={RESUMEN}
        error={null}
        lado
        onAbrir={(t) => abiertas.push(t)}
        onReintentar={() => reintentos++}
        {...props}
      />,
    );
  });
  return {
    renderer,
    abiertas,
    reintentos: () => reintentos,
    texto: () => JSON.stringify(renderer.toJSON()),
  };
}

describe("ContenidoPanel", () => {
  it("muestra Ventas del mes y Por cobrar con sus montos en lempiras", () => {
    const { texto } = montar();
    expect(texto()).toContain("Ventas del mes");
    expect(texto()).toContain("L 4,500.00");
    expect(texto()).toContain("3 ventas");
    expect(texto()).toContain("Por cobrar");
    expect(texto()).toContain("L 1,200.50");
    expect(texto()).toContain("1 pedido");
  });

  it("lista solo las acciones con cantidad y cada una se puede abrir", () => {
    const { renderer, abiertas, texto } = montar();
    expect(texto()).toContain("Pedidos por enviar");
    expect(texto()).toContain("Ofertas sin responder");
    expect(texto()).not.toContain("Comprobantes por confirmar");

    act(() =>
      renderer.root
        .findByProps({ accessibilityLabel: "Pedidos por enviar: 2" })
        .props.onPress(),
    );
    expect(abiertas).toEqual(["Pedidos por enviar"]);
  });

  it("ofrece los accesos a Mis publicaciones y Ventas", () => {
    const { renderer, abiertas } = montar();
    act(() =>
      renderer.root
        .findByProps({ accessibilityLabel: "Mis publicaciones" })
        .props.onPress(),
    );
    act(() =>
      renderer.root
        .findByProps({ accessibilityLabel: "Ventas" })
        .props.onPress(),
    );
    expect(abiertas).toEqual(["Mis publicaciones", "Ventas"]);
  });

  it("no muestra Trades del mes ni Retirar ganancias (fase 2)", () => {
    const { texto } = montar();
    expect(texto()).not.toContain("Trades del mes");
    expect(texto()).not.toContain("Retirar ganancias");
  });

  it("sin acciones pendientes lo dice y muestra L 0.00", () => {
    const { texto } = montar({
      datos: {
        ventasMes: { mes: "2026-12", cantidad: 0, monto: 0 },
        porCobrar: { cantidad: 0, monto: 0 },
        acciones: [{ tipo: "PedidosPorEnviar", cantidad: 0 }],
      },
    });
    expect(texto()).toContain("No tiene acciones pendientes");
    expect(texto()).toContain("L 0.00");
  });

  it("con un error muestra el mensaje y «Reintentar» funciona", () => {
    const { renderer, texto, reintentos } = montar({
      datos: null,
      error: { tipo: "red" },
    });
    expect(texto()).toContain("Sin conexión");
    act(() =>
      renderer.root
        .findByProps({ accessibilityRole: "button" })
        .props.onPress(),
    );
    expect(reintentos()).toBe(1);
  });
});
