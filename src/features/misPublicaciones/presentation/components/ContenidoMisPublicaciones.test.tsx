import React from "react";
import { act, create, ReactTestRenderer } from "react-test-renderer";
import type { MiPublicacion } from "../../domain/entities/MiPublicacion";
import { ContenidoMisPublicaciones } from "./ContenidoMisPublicaciones";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const crear = (id: string, estado: MiPublicacion["estado"]): MiPublicacion => ({
  id,
  titulo: `Anuncio ${id}`,
  precio: 3500,
  modalidad: "Venta",
  estado,
  condicionDeclarada: "NM",
  fotoPrincipal: null,
  vistas: 1,
  creadoEn: "",
  actualizadoEn: "",
  verificacion: null,
});

function montar(
  props: Partial<React.ComponentProps<typeof ContenidoMisPublicaciones>> = {},
) {
  const eventos: string[] = [];
  let renderer!: ReactTestRenderer;
  act(() => {
    renderer = create(
      <ContenidoMisPublicaciones
        filtro="Todas"
        items={[]}
        cargando={false}
        error={null}
        enCurso={{}}
        errores={{}}
        onAbrir={(id) => eventos.push(`abrir:${id}`)}
        onEditar={(id) => eventos.push(`editar:${id}`)}
        onPausar={(p) => eventos.push(`pausar:${p.id}`)}
        onReactivar={(p) => eventos.push(`reactivar:${p.id}`)}
        onEliminar={(p) => eventos.push(`eliminar:${p.id}`)}
        onPublicar={() => eventos.push("publicar")}
        onReintentar={() => eventos.push("reintentar")}
        {...props}
      />,
    );
  });
  const textos = () => JSON.stringify(renderer.toJSON());
  const boton = (etiqueta: string) =>
    renderer.root.find(
      (n) =>
        n.props.accessibilityRole === "button" &&
        n.props.accessibilityLabel === etiqueta &&
        typeof n.props.onPress === "function",
    );
  const botones = () =>
    renderer.root
      .findAll(
        (n) =>
          n.props.accessibilityRole === "button" &&
          typeof n.props.onPress === "function",
      )
      .map((n) => n.props.accessibilityLabel);
  return { eventos, textos, boton, botones };
}

describe("ContenidoMisPublicaciones", () => {
  it("sin anuncios muestra el estado vacío y el botón Publicar artículo", () => {
    const { textos, eventos, boton } = montar();
    expect(textos()).toContain("Aún no tiene anuncios");
    act(() => {
      boton("Publicar artículo").props.onPress();
    });
    expect(eventos).toEqual(["publicar"]);
  });
  it("vacío dentro de un filtro lo indica y sigue ofreciendo publicar", () => {
    const { textos } = montar({ filtro: "Vendida" });
    expect(textos()).toContain("«Vendidas»");
  });

  it("el error ofrece Reintentar", () => {
    const { boton, eventos } = montar({ error: { tipo: "red" } });
    act(() => {
      boton("Reintentar").props.onPress();
    });
    expect(eventos).toEqual(["reintentar"]);
  });

  it("cada tarjeta muestra su etiqueta de estado", () => {
    const { textos } = montar({
      items: [
        crear("a", "Activa"),
        crear("b", "Pausada"),
        crear("c", "Vendida"),
      ],
    });
    for (const t of ["Activo", "Pausado", "Vendido"])
      expect(textos()).toContain(t);
  });

  it("las acciones dependen del estado", () => {
    const activa = montar({ items: [crear("a", "Activa")] }).botones();
    expect(activa).toEqual(
      expect.arrayContaining(["Editar", "Pausar", "Eliminar"]),
    );
    expect(activa).not.toContain("Reactivar");

    const pausada = montar({ items: [crear("b", "Pausada")] }).botones();
    expect(pausada).toEqual(
      expect.arrayContaining(["Editar", "Reactivar", "Eliminar"]),
    );
    expect(pausada).not.toContain("Pausar");

    const vendida = montar({ items: [crear("c", "Vendida")] }).botones();
    expect(vendida).not.toEqual(expect.arrayContaining(["Editar"]));
  });

  it("Editar y Eliminar avisan con la publicación elegida", () => {
    const { boton, eventos } = montar({ items: [crear("a", "Activa")] });
    act(() => {
      boton("Editar").props.onPress();
      boton("Eliminar").props.onPress();
    });
    expect(eventos).toEqual(["editar:a", "eliminar:a"]);
  });

  it("deshabilita los botones de la tarjeta con una acción en curso", () => {
    const { boton } = montar({
      items: [crear("a", "Activa")],
      enCurso: { a: "pausar" },
    });
    expect(boton("Editar").props.disabled).toBe(true);
  });
});
