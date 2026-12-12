import React from "react";
import { act, create, ReactTestInstance } from "react-test-renderer";
import { fail, ok, type Result } from "../../../../core/result/Result";
import {
  ConfirmarComprobante,
  ObtenerPagoPedido,
  RechazarComprobante,
  SubirComprobante,
} from "../../application/CasosPago";
import type { SelectorComprobante } from "../../application/SelectorComprobante";
import type {
  ArchivoComprobante,
  PagoPedido,
} from "../../domain/entities/PagoPedido";
import type {
  PagoFallo,
  PagosRepository,
} from "../../domain/repositories/PagosRepository";
import type { DependenciasPagos } from "../DependenciasPagos";
import { usePagoPedido } from "../hooks/usePagoPedido";
import { SeccionPago } from "./SeccionPago";

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

// El primer render carga Modal, Image y TextInput en frío; en CI, con varias
// suites en paralelo, supera los 5 s por defecto.
jest.setTimeout(20_000);

type R = Promise<Result<PagoPedido, PagoFallo>>;

const PAGO: PagoPedido = {
  pedidoId: "p1",
  rol: "comprador",
  total: 1250,
  estado: "PendienteComprobante",
  comprobante: null,
  venceEn: null,
  motivoRechazo: null,
};
const COMPROBANTE = {
  url: "https://cdn/c.jpg",
  mimeType: "image/jpeg",
  nombre: "c.jpg",
  subidoEn: null,
};
const FOTO: ArchivoComprobante = {
  uri: "file://c.jpg",
  nombre: "c.jpg",
  mimeType: "image/jpeg",
  tamanoBytes: 2048,
};

function crearDeps(inicial: Result<PagoPedido, PagoFallo>) {
  const llamadas: string[] = [];
  const repo: PagosRepository = {
    obtener: async (): R => inicial,
    subirComprobante: async (_id, archivo): R => {
      llamadas.push(`subir:${archivo.nombre}`);
      return ok({
        ...PAGO,
        estado: "ComprobanteEnviado",
        comprobante: COMPROBANTE,
      });
    },
    confirmar: async (): R => {
      llamadas.push("confirmar");
      return ok({ ...PAGO, rol: "vendedor", estado: "Confirmado" });
    },
    rechazar: async (_id, motivo): R => {
      llamadas.push(`rechazar:${motivo}`);
      return fail({ tipo: "rechazado", mensaje: "El plazo venció." });
    },
  };
  let seleccion: ArchivoComprobante | null = FOTO;
  const selector: SelectorComprobante = {
    puedeTomarFoto: true,
    tomarFoto: async () => ok(seleccion),
    elegirImagen: async () => ok(seleccion),
    elegirPdf: async () => ok(seleccion),
  };
  const deps: DependenciasPagos = {
    obtenerPago: new ObtenerPagoPedido(repo),
    subirComprobante: new SubirComprobante(repo),
    confirmarComprobante: new ConfirmarComprobante(repo),
    rechazarComprobante: new RechazarComprobante(repo),
    selector,
  };
  return {
    deps,
    llamadas,
    elegirLuego: (a: ArchivoComprobante | null) => (seleccion = a),
  };
}

async function montar(deps: DependenciasPagos) {
  let vm!: ReturnType<typeof usePagoPedido>;
  function Pantalla() {
    vm = usePagoPedido(deps, "p1");
    return <SeccionPago vm={vm} />;
  }
  let renderer!: ReturnType<typeof create>;
  await act(async () => {
    renderer = create(<Pantalla />);
  });
  const textos = () =>
    renderer.root
      .findAll((n) => typeof n.props.children === "string")
      .map((n) => n.props.children as string)
      .concat(
        renderer.root
          .findAll((n) => Array.isArray(n.props.children))
          .map((n) =>
            (n.props.children as unknown[])
              .filter((c) => typeof c === "string" || typeof c === "number")
              .join(""),
          ),
      )
      .join(" | ");
  const boton = (texto: string): ReactTestInstance => {
    const encontrados = renderer.root.findAll(
      (n) =>
        n.props.accessibilityRole === "button" &&
        typeof n.props.onPress === "function" &&
        n.findAll((c) => c.props.children === texto).length > 0,
    );
    if (!encontrados.length) throw new Error(`Sin botón "${texto}"`);
    return encontrados[encontrados.length - 1]!;
  };
  const tocar = async (texto: string) => {
    await act(async () => boton(texto).props.onPress());
  };
  return { vm: () => vm, textos, boton, tocar };
}

describe("SeccionPago – comprador", () => {
  it("elige un comprobante, muestra la vista previa y lo envía", async () => {
    const { deps, llamadas } = crearDeps(ok(PAGO));
    const ui = await montar(deps);
    expect(ui.textos()).toContain("Sube tu comprobante de transferencia acá");
    expect(ui.textos()).toContain("📷 Tomar foto");

    await ui.tocar("🖼️ Elegir imagen");
    expect(ui.vm().archivo).toEqual(FOTO);
    expect(ui.textos()).toContain("⤢ Ver en pantalla completa");

    await ui.tocar("Enviar comprobante");
    expect(llamadas).toEqual(["subir:c.jpg"]);
    expect(ui.vm().archivo).toBeNull();
    expect(ui.textos()).toContain("🕒 El vendedor lo verá antes de enviar.");
    expect(ui.textos()).toContain("Comprobante en revisión");
  });

  it("rechaza archivos inválidos sin subirlos", async () => {
    const { deps, llamadas, elegirLuego } = crearDeps(ok(PAGO));
    elegirLuego({ ...FOTO, mimeType: "text/plain" });
    const ui = await montar(deps);
    await ui.tocar("📄 Subir PDF");
    expect(ui.vm().archivo).toBeNull();
    expect(ui.vm().errorArchivo).toMatch(/Formato no permitido/);
    expect(llamadas).toEqual([]);
  });

  it("muestra el motivo del rechazo y permite subir de nuevo", async () => {
    const { deps } = crearDeps(
      ok({ ...PAGO, estado: "Rechazado", motivoRechazo: "Ilegible" }),
    );
    const ui = await montar(deps);
    expect(ui.textos()).toContain("El vendedor rechazó tu comprobante");
    expect(ui.textos()).toContain("Motivo: Ilegible");
    expect(ui.textos()).toContain("Sube tu comprobante de transferencia acá");
  });
});

describe("SeccionPago – vendedor", () => {
  const enviado: PagoPedido = {
    ...PAGO,
    rol: "vendedor",
    estado: "ComprobanteEnviado",
    comprobante: COMPROBANTE,
    venceEn: new Date(Date.now() + 47.5 * 3_600_000).toISOString(),
  };

  it("avisa del plazo y habilita decidir solo tras ver el comprobante", async () => {
    const { deps, llamadas } = crearDeps(ok(enviado));
    const ui = await montar(deps);
    expect(ui.textos()).toContain(
      "El comprador subió un comprobante. Tienes 48 horas",
    );
    expect(ui.textos()).toContain("Te quedan 48 horas para decidir.");
    expect(ui.boton("Confirmar").props.disabled).toBe(true);
    expect(ui.boton("Rechazar").props.disabled).toBe(true);

    await ui.tocar("⤢ Ver en pantalla completa");
    expect(ui.boton("Confirmar").props.disabled).toBe(false);

    await ui.tocar("Confirmar");
    await ui.tocar("Confirmar pago");
    expect(llamadas).toEqual(["confirmar"]);
    expect(ui.vm().pago?.estado).toBe("Confirmado");
    expect(ui.textos()).toContain(
      "✅ Confirmaste el pago. Ya puedes enviar el pedido.",
    );
  });

  it("muestra el error del backend al rechazar y conserva el estado", async () => {
    const { deps, llamadas } = crearDeps(ok(enviado));
    const ui = await montar(deps);
    await ui.tocar("⤢ Ver en pantalla completa");
    await ui.tocar("Rechazar");
    const rechazarModal = ui.boton("Rechazar");
    await act(async () => rechazarModal.props.onPress());
    expect(llamadas).toEqual(["rechazar:null"]);
    expect(ui.vm().errorAccion).toBe("El plazo venció.");
    expect(ui.vm().pago?.estado).toBe("ComprobanteEnviado");
  });
});

describe("usePagoPedido", () => {
  it("marca la sesión expirada y ofrece reintentar", async () => {
    const { deps } = crearDeps(fail({ tipo: "sesion" }));
    const ui = await montar(deps);
    expect(ui.vm().sesionExpirada).toBe(true);
    expect(ui.textos()).toContain("No pudimos cargar el pago");
    expect(ui.textos()).toContain("Reintentar");
  });
});
