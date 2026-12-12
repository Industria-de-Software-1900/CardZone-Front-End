import {
  ESTADOS_PEDIDO,
  esEstadoPedido,
  etiquetaEstado,
  formatearFechaPedido,
  tonoEstado,
} from "./Pedido";

describe("Pedido", () => {
  it("reconoce solo los estados del backend", () => {
    expect(ESTADOS_PEDIDO).toHaveLength(8);
    expect(esEstadoPedido("EnPuntoEntrega")).toBe(true);
    expect(esEstadoPedido("enviado")).toBe(false);
    expect(esEstadoPedido(undefined)).toBe(false);
  });

  it("muestra etiquetas legibles", () => {
    expect(etiquetaEstado("EnPuntoEntrega")).toBe("En punto de entrega");
    expect(etiquetaEstado("EnDisputa")).toBe("En disputa");
    expect(etiquetaEstado("Pagado")).toBe("Pagado");
  });

  it("asigna el tono del badge según el estado", () => {
    expect(tonoEstado("Completado")).toBe("exito");
    expect(tonoEstado("Recibido")).toBe("exito");
    expect(tonoEstado("Cancelado")).toBe("problema");
    expect(tonoEstado("EnDisputa")).toBe("problema");
    expect(tonoEstado("Enviado")).toBe("enCurso");
  });

  it("formatea la fecha sin Intl y tolera valores inválidos", () => {
    expect(formatearFechaPedido("2026-12-05T15:00:00")).toBe("5 dic 2026");
    expect(formatearFechaPedido("")).toBe("");
    expect(formatearFechaPedido("no-fecha")).toBe("");
  });
});
