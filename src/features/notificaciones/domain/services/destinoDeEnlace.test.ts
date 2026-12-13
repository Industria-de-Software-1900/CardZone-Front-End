import { destinoDeEnlace } from "./destinoDeEnlace";

describe("destinoDeEnlace", () => {
  it("lleva a un pedido o a un anuncio", () => {
    expect(destinoDeEnlace("/pedidos/abc")).toEqual({
      pantalla: "SeguimientoPedido",
      id: "abc",
    });
    expect(destinoDeEnlace("/publicaciones/xyz?x=1")).toEqual({
      pantalla: "DetallePublicacion",
      id: "xyz",
    });
  });

  it("los enlaces vacíos o desconocidos no llevan a ningún lado", () => {
    expect(destinoDeEnlace(null)).toBeNull();
    expect(destinoDeEnlace("")).toBeNull();
    expect(destinoDeEnlace("/pedidos/")).toBeNull();
    expect(destinoDeEnlace("/otra/cosa")).toBeNull();
    expect(destinoDeEnlace("https://malo.com/pedidos/1")).toBeNull();
  });
});
