import type {
  EstadoPublicacion,
  FiltroEstado,
} from "../entities/MiPublicacion";

/** Intención visual de la etiqueta; la presentación la traduce a color. */
export type TonoEstado = "exito" | "aviso" | "info" | "neutro";

export function etiquetaEstado(estado: EstadoPublicacion): string {
  switch (estado) {
    case "Activa":
      return "Activo";
    case "Pausada":
      return "Pausado";
    case "EnNegociacion":
      return "En negociación";
    case "Vendida":
      return "Vendido";
    case "Oculta":
      return "Oculto";
  }
}

export function tonoEstado(estado: EstadoPublicacion): TonoEstado {
  switch (estado) {
    case "Activa":
      return "exito";
    case "Pausada":
      return "aviso";
    case "EnNegociacion":
      return "info";
    case "Vendida":
    case "Oculta":
      return "neutro";
  }
}

export function etiquetaFiltro(filtro: FiltroEstado): string {
  switch (filtro) {
    case "Todas":
      return "Todas";
    case "Activa":
      return "Activas";
    case "Pausada":
      return "Pausadas";
    case "EnNegociacion":
      return "En negociación";
    case "Vendida":
      return "Vendidas";
  }
}

/** Estado que se envía al backend para el filtro (`undefined` = todas). */
export const estadoDeFiltro = (
  filtro: FiltroEstado,
): EstadoPublicacion | undefined => (filtro === "Todas" ? undefined : filtro);
