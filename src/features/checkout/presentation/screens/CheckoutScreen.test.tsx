import React from "react";
import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { fail, ok, type Result } from "../../../../core/result/Result";
import { ObtenerDetallePublicacion } from "../../../catalog/application/ConsultasPublicaciones";
import type { DetallePublicacion } from "../../../catalog/domain/entities/Publicacion";
import type { PublicacionesRepository } from "../../../catalog/domain/repositories/PublicacionesRepository";
import {
  CrearPedido,
  ObtenerOfertaParaPago,
} from "../../application/CrearPedido";
import type { NuevoPedido, PedidoCreado } from "../../domain/entities/Checkout";
import type { CheckoutFallo } from "../../domain/repositories/CheckoutRepository";
import { DependenciasCheckoutProvider } from "../DependenciasCheckout";
import { CheckoutScreen } from "./CheckoutScreen";

jest.mock("../../../../navigation/MarcoPrincipal", () => ({
  MarcoPrincipal: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock("../../../../core/auth/AuthStateContext", () => ({
  useAuthState: () => ({
    estaAutenticado: true,
    usuario: { id: "comprador1", nombreUsuario: "misty", roles: [] },
  }),
}));

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;
jest.setTimeout(20_000);

const DETALLE: DetallePublicacion = {
  id: "pub1",
  titulo: "Charizard Base Set",
  descripcion: null,
  estado: "Activa",
  categoria: { id: "1", nombre: "Cartas", tipo: "carta" },
  condicionDeclarada: "LP",
  condicionVerificada: null,
  precio: 1000,
  modalidad: "Venta",
  metodosPago: ["Transferencia", "Efectivo"],
  tipoEntrega: ["EnPersona", "Encomienda"],
  costoEnvio: 150,
  ciudad: "Tegucigalpa",
  fotos: [{ id: "f1", url: "https://cdn/f1.jpg", esReverso: false }],
  carta: {
    juego: "Pokémon",
    setEdicion: "Base Set",
    numeroCarta: null,
    idioma: "Inglés",
    graduada: false,
  },
  videojuego: null,
  vendedor: {
    id: "vendedor1",
    nombreUsuario: "ash",
    fotoUrl: null,
    calificacion: null,
    ventasCompletadas: 0,
  },
};

type R = Result<PedidoCreado, CheckoutFallo>;

async function montar(detalle: DetallePublicacion = DETALLE) {
  const pedidos: NuevoPedido[] = [];
  let resolver!: (r: R) => void;
  const crearPedido = new CrearPedido({
    crearPedido: (nuevo) => {
      pedidos.push(nuevo);
      return new Promise<R>((res) => (resolver = res));
    },
  });
  const obtenerDetalle = new ObtenerDetallePublicacion({
    obtenerDetalle: async () => ok(detalle),
  } as unknown as PublicacionesRepository);
  const navigation = { replace: jest.fn(), navigate: jest.fn() };
  let r!: ReactTestRenderer;
  await act(async () => {
    r = create(
      <DependenciasCheckoutProvider
        dependencias={{
          crearPedido,
          obtenerDetalle,
          obtenerOferta: new ObtenerOfertaParaPago({
            obtener: async () => fail("no-encontrada"),
          }),
        }}
      >
        <CheckoutScreen
          navigation={navigation as never}
          route={{
            key: "c",
            name: "Checkout",
            params: { publicacionId: "pub1" },
          }}
        />
      </DependenciasCheckoutProvider>,
    );
  });
  const textos = () =>
    r.root
      .findAll((n) => typeof n.props.children === "string")
      .map((n) => n.props.children as string);
  const pulsable = (texto: string) =>
    r.root
      .findAll(
        (n) =>
          typeof n.props.onPress === "function" &&
          n.findAll((c) => c.props.children === texto).length > 0,
      )
      .at(-1)!;
  const tocar = async (texto: string) => {
    await act(async () => pulsable(texto).props.onPress());
  };
  const escribir = async (valor: string) => {
    const input = r.root.find(
      (n) =>
        n.props.placeholder === "Ej: City Mall, Tegucigalpa" &&
        n.props.onChangeText,
    );
    await act(async () => input.props.onChangeText(valor));
  };
  const resolverPedido = async (res: R) => {
    await act(async () => resolver(res));
  };
  return {
    r,
    textos,
    pulsable,
    tocar,
    escribir,
    pedidos,
    navigation,
    resolverPedido,
  };
}

describe("CheckoutScreen", () => {
  it("muestra el resumen y el total con el envío de la encomienda", async () => {
    const ui = await montar();
    expect(ui.textos()).toEqual(
      expect.arrayContaining([
        "Charizard Base Set",
        "Pokémon · Base Set",
        "L 1,000.00",
      ]),
    );
    await ui.tocar("Encomienda");
    expect(ui.textos()).toContain("L 1,150.00");
  });

  it("entrega en persona pide punto de encuentro y luego va al detalle (efectivo)", async () => {
    const ui = await montar();
    await ui.tocar("Efectivo");
    await ui.tocar("En persona");
    await ui.tocar("Confirmar compra");
    expect(ui.textos()).toContain("Indica el punto de encuentro.");
    expect(ui.pedidos).toHaveLength(0);

    await ui.escribir("City Mall, Tegucigalpa");
    await ui.tocar("Confirmar compra");
    expect(ui.pedidos).toEqual([
      {
        publicacionId: "pub1",
        ofertaId: null,
        metodoPago: "Efectivo",
        tipoEntrega: "EnPersona",
        puntoEncuentro: "City Mall, Tegucigalpa",
      },
    ]);
    // Deshabilitado mientras envía.
    const boton = ui.r.root.find(
      (n) =>
        n.props.accessibilityRole === "button" &&
        n.props.accessibilityState?.busy,
    );
    expect(boton.props.disabled).toBe(true);

    await ui.resolverPedido(ok({ id: "ped1", metodoPago: "Efectivo" }));
    expect(ui.navigation.replace).toHaveBeenCalledWith("SeguimientoPedido", {
      id: "ped1",
      metodoPago: "Efectivo",
    });
  });

  it("un 409 muestra «Este artículo ya no está disponible»", async () => {
    const ui = await montar();
    await ui.tocar("Transferencia");
    await ui.tocar("Encomienda");
    await ui.tocar("Confirmar compra");
    await ui.resolverPedido(fail({ tipo: "no-disponible" }));
    expect(ui.textos()).toContain("Este artículo ya no está disponible");
    expect(ui.navigation.replace).not.toHaveBeenCalled();
  });

  it("el efectivo deshabilita la encomienda", async () => {
    const ui = await montar();
    await ui.tocar("Efectivo");
    expect(ui.textos()).toContain("No disponible con Efectivo");
  });

  it("no deja comprar un anuncio que ya no está activo", async () => {
    const ui = await montar({ ...DETALLE, estado: "Vendida" });
    expect(ui.textos()).toContain("Este artículo ya no está disponible");
  });
});
