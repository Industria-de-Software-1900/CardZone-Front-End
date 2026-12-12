import { ESTADOS_PUBLICACION } from "../entities/MiPublicacion";
import { accionesDePublicacion } from "./accionesDePublicacion";
import {
  estadoDeFiltro,
  etiquetaEstado,
  etiquetaFiltro,
  tonoEstado,
} from "./estadoPublicacion";

describe("etiquetas de estado", () => {
  it("usa texto en español para cada estado", () => {
    expect(ESTADOS_PUBLICACION.map(etiquetaEstado)).toEqual([
      "Activo",
      "Pausado",
      "En negociación",
      "Vendido",
      "Oculto",
    ]);
  });

  it("asigna un tono distinto a activo, pausado y negociación", () => {
    expect(tonoEstado("Activa")).toBe("exito");
    expect(tonoEstado("Pausada")).toBe("aviso");
    expect(tonoEstado("EnNegociacion")).toBe("info");
    expect(tonoEstado("Vendida")).toBe("neutro");
  });
});

describe("filtro por estado", () => {
  it("«Todas» no envía estado y los demás envían el del backend", () => {
    expect(estadoDeFiltro("Todas")).toBeUndefined();
    expect(estadoDeFiltro("Pausada")).toBe("Pausada");
    expect(etiquetaFiltro("Vendida")).toBe("Vendidas");
  });
});

describe("accionesDePublicacion", () => {
  it("activa: editar, pausar y eliminar", () => {
    expect(accionesDePublicacion("Activa")).toEqual({
      editar: true,
      pausar: true,
      reactivar: false,
      eliminar: true,
    });
  });

  it("pausada: editar, reactivar y eliminar", () => {
    expect(accionesDePublicacion("Pausada")).toEqual({
      editar: true,
      pausar: false,
      reactivar: true,
      eliminar: true,
    });
  });

  it.each(["EnNegociacion", "Vendida", "Oculta"] as const)(
    "%s no ofrece acciones",
    (estado) => {
      expect(Object.values(accionesDePublicacion(estado))).not.toContain(true);
    },
  );
});
