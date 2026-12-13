import { fail, ok } from "../../../core/result/Result";
import type {
  NuevoPedido,
  OpcionesCheckout,
} from "../domain/entities/Checkout";
import { CrearPedido, ObtenerOfertaParaPago } from "./CrearPedido";

const OPCIONES: OpcionesCheckout = {
  metodosPago: ["Efectivo"],
  tiposEntrega: ["EnPersona"],
};
const SELECCION = {
  metodoPago: "Efectivo" as const,
  tipoEntrega: "EnPersona" as const,
  puntoEncuentro: " City Mall ",
};

describe("CrearPedido", () => {
  it("pasa el ofertaId para pagar una oferta aceptada", async () => {
    const enviados: NuevoPedido[] = [];
    const caso = new CrearPedido({
      crearPedido: async (n) => {
        enviados.push(n);
        return ok({ id: "p1", metodoPago: "Efectivo" });
      },
    });
    await caso.ejecutar("pub1", SELECCION, OPCIONES, "of1");
    expect(enviados[0]).toMatchObject({
      publicacionId: "pub1",
      ofertaId: "of1",
      puntoEncuentro: "City Mall",
    });
  });

  it("no llama al servidor si la selección es inválida", async () => {
    const crearPedido = jest.fn();
    const r = await new CrearPedido({ crearPedido }).ejecutar(
      "pub1",
      { ...SELECCION, puntoEncuentro: "" },
      OPCIONES,
      "of1",
    );
    expect(r.ok).toBe(false);
    expect(crearPedido).not.toHaveBeenCalled();
  });
});

describe("ObtenerOfertaParaPago", () => {
  it("delega en el repositorio", async () => {
    const oferta = {
      id: "of1",
      montoAcordado: 900,
      aceptada: true,
      pedidoId: null,
    };
    const caso = new ObtenerOfertaParaPago({
      obtener: async (id) =>
        id === "of1" ? ok(oferta) : fail("no-encontrada"),
    });
    expect(await caso.ejecutar("of1")).toEqual(ok(oferta));
    expect(await caso.ejecutar("x")).toEqual(fail("no-encontrada"));
  });
});
