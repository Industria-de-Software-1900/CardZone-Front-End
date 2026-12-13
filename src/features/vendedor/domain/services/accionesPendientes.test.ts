import {
  accionesVisibles,
  destinoAccion,
  esTipoAccion,
  etiquetaAccion,
} from "./accionesPendientes";

describe("accionesPendientes", () => {
  it("muestra solo las acciones con cantidad y respeta el orden", () => {
    expect(
      accionesVisibles([
        { tipo: "ComprobantesPorConfirmar", cantidad: 0 },
        { tipo: "PedidosPorEnviar", cantidad: 3 },
        { tipo: "OfertasSinResponder", cantidad: 1 },
      ]),
    ).toEqual([
      { tipo: "PedidosPorEnviar", cantidad: 3 },
      { tipo: "OfertasSinResponder", cantidad: 1 },
    ]);
  });

  it("si todas están en cero no queda ninguna", () => {
    expect(
      accionesVisibles([{ tipo: "PedidosPorEnviar", cantidad: 0 }]),
    ).toEqual([]);
  });

  it("etiquetas en español y reconocimiento de tipos", () => {
    expect(etiquetaAccion("ComprobantesPorConfirmar")).toBe(
      "Comprobantes por confirmar",
    );
    expect(etiquetaAccion("PedidosPorEnviar")).toBe("Pedidos por enviar");
    expect(etiquetaAccion("OfertasSinResponder")).toBe("Ofertas sin responder");
    expect(esTipoAccion("PedidosPorEnviar")).toBe(true);
    expect(esTipoAccion("Otra")).toBe(false);
  });
});

describe("destinoAccion", () => {
  it("cada acción abre su lista: ventas por estado u ofertas en el chat", () => {
    expect(destinoAccion("ComprobantesPorConfirmar")).toEqual({
      pantalla: "ventas",
      estado: "Pendiente",
    });
    expect(destinoAccion("PedidosPorEnviar")).toEqual({
      pantalla: "ventas",
      estado: "Pagado",
    });
    expect(destinoAccion("OfertasSinResponder")).toEqual({
      pantalla: "conversaciones",
    });
  });
});
