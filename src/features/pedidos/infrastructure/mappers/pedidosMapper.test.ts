import { aPaginaPedidos, aPedidoResumen } from "./pedidosMapper";

const dto = {
  id: "p1",
  publicacionId: "pub1",
  titulo: "Charizard Base Set",
  fotoUrl: "https://img/1.jpg",
  total: 1250.5,
  estado: "Enviado",
  metodoPago: "Transferencia",
  creadoEn: "2026-12-01T10:00:00Z",
  contraparte: { id: "u2", nombreUsuario: "ash" },
};

describe("pedidosMapper", () => {
  it("mapea el contrato supuesto", () => {
    expect(aPedidoResumen(dto)).toEqual({
      id: "p1",
      publicacionId: "pub1",
      titulo: "Charizard Base Set",
      fotoUrl: "https://img/1.jpg",
      total: 1250.5,
      estado: "Enviado",
      creadoEn: "2026-12-01T10:00:00Z",
      contraparte: "ash",
      metodoPago: "Transferencia",
    });
  });

  it("acepta nombres alternativos de campos", () => {
    const r = aPedidoResumen({
      id: 7,
      total: "300",
      estado: "Completado",
      tituloPublicacion: "Zelda",
      fotoPortadaUrl: "f.jpg",
      vendedor: { nombreUsuario: "link" },
      publicacion: { id: "pub9" },
    });
    expect(r).toMatchObject({
      id: "7",
      total: 300,
      titulo: "Zelda",
      fotoUrl: "f.jpg",
      contraparte: "link",
      publicacionId: "pub9",
    });
  });

  it("descarta filas sin id, total o con estado desconocido", () => {
    expect(aPedidoResumen({ ...dto, id: undefined })).toBeNull();
    expect(aPedidoResumen({ ...dto, total: "abc" })).toBeNull();
    expect(aPedidoResumen({ ...dto, estado: "Perdido" })).toBeNull();
    expect(aPedidoResumen(null)).toBeNull();
  });

  it("mapea la página omitiendo filas inválidas", () => {
    expect(
      aPaginaPedidos({
        items: [dto, { id: "x" }],
        pagina: 2,
        tamanoPagina: 20,
        total: 21,
      }),
    ).toMatchObject({
      pagina: 2,
      tamanoPagina: 20,
      total: 21,
      items: [{ id: "p1" }],
    });
    expect(aPaginaPedidos({ datos: [] })).toBeNull();
  });
});
