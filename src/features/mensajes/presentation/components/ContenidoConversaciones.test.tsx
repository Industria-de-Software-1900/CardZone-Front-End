import React from "react";
import { act, create } from "react-test-renderer";
import type { ResumenConversacion } from "../../domain/entities/Conversacion";
import { ContenidoConversaciones } from "./ContenidoConversaciones";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const AHORA = new Date(2026, 11, 12, 18, 0);
const ITEM: ResumenConversacion = {
  id: "c1",
  anuncio: { id: "a1", titulo: "Charizard", fotoUrl: null, precio: 100 },
  interlocutor: { id: "v1", nombre: "cartas_hn" },
  ultimoMensaje: "¿Sigue disponible?",
  ultimoMensajeEn: new Date(2026, 11, 12, 9, 15).toISOString(),
  noLeidos: 3,
};

function montar(
  props: Partial<React.ComponentProps<typeof ContenidoConversaciones>> = {},
) {
  const abiertas: string[] = [];
  const acciones = { reintentos: 0, explorar: 0 };
  let r!: ReturnType<typeof create>;
  act(() => {
    r = create(
      <ContenidoConversaciones
        cargando={false}
        items={[ITEM]}
        error={null}
        ahora={AHORA}
        onAbrir={(id) => abiertas.push(id)}
        onReintentar={() => acciones.reintentos++}
        onExplorar={() => acciones.explorar++}
        {...props}
      />,
    );
  });
  const textos = () =>
    r.root.findAllByType("Text" as never).map((t) => String(t.props.children));
  return { r, abiertas, acciones, textos };
}

describe("ContenidoConversaciones", () => {
  it("muestra el último mensaje, la hora y el contador de no leídos", () => {
    const { textos, r, abiertas } = montar();
    expect(textos()).toEqual(
      expect.arrayContaining([
        "cartas_hn",
        "Charizard",
        "¿Sigue disponible?",
        "9:15 a. m.",
        "3",
      ]),
    );
    act(() => {
      r.root.findByProps({ accessibilityRole: "button" }).props.onPress();
    });
    expect(abiertas).toEqual(["c1"]);
  });

  it("sin no leídos no muestra insignia", () => {
    const { textos } = montar({ items: [{ ...ITEM, noLeidos: 0 }] });
    expect(textos()).not.toContain("0");
  });

  it("estado vacío con acción para explorar", () => {
    const { textos, r, acciones } = montar({ items: [] });
    expect(textos()).toContain("Aún no tiene conversaciones");
    act(() => {
      r.root
        .findByProps({ accessibilityLabel: "Explorar anuncios" })
        .props.onPress();
    });
    expect(acciones.explorar).toBe(1);
  });

  it("error con reintento", () => {
    const { r, acciones } = montar({ items: null, error: { tipo: "red" } });
    act(() => {
      r.root.findByProps({ accessibilityLabel: "Reintentar" }).props.onPress();
    });
    expect(acciones.reintentos).toBe(1);
  });
});
