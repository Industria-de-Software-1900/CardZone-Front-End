import {
  ORDENES_BUSQUEDA,
  SIN_FILTROS,
  type OpcionesFiltro,
  type OrdenBusqueda,
} from "../entities/FiltrosBusqueda";

/** Parámetros de la URL de Explorar (`/explorar?q=…&juego=3`). Todos son texto y opcionales. */
export type ParametrosBusqueda = Partial<
  Record<
    | "q"
    | "categoria"
    | "juego"
    | "plataforma"
    | "condicion"
    | "precioMin"
    | "precioMax"
    | "ciudad"
    | "verificados"
    | "orden",
    string
  >
>;

export interface EstadoBusqueda {
  texto: string;
  filtros: OpcionesFiltro;
}

function entero(valor: string | undefined): number | null {
  if (valor === undefined || !/^\d+$/.test(valor)) return null;
  return Number(valor);
}

function monto(valor: string | undefined): number | null {
  if (valor === undefined || valor.trim() === "") return null;
  const n = Number(valor);
  return Number.isFinite(n) ? n : null;
}

function textoOpcional(valor: string | undefined): string | null {
  const limpio = valor?.trim();
  return limpio ? limpio : null;
}

function orden(valor: string | undefined): OrdenBusqueda {
  return ORDENES_BUSQUEDA.find((o) => o === valor) ?? SIN_FILTROS.orden;
}

/** Lee la URL; los valores inválidos se ignoran en lugar de romper la pantalla. */
export function paramsAEstado(params?: ParametrosBusqueda): EstadoBusqueda {
  return {
    texto: params?.q ?? "",
    filtros: {
      categoria: entero(params?.categoria),
      juego: entero(params?.juego),
      plataforma: entero(params?.plataforma),
      condicion: textoOpcional(params?.condicion),
      precioMin: monto(params?.precioMin),
      precioMax: monto(params?.precioMax),
      ciudad: textoOpcional(params?.ciudad),
      soloVerificados: params?.verificados === "1",
      orden: orden(params?.orden),
    },
  };
}

/** Genera la URL; los filtros vacíos quedan en `undefined` para que React Navigation los quite. */
export function estadoAParams(estado: EstadoBusqueda): ParametrosBusqueda {
  const { texto, filtros: f } = estado;
  const texto_ = (n: number | null) => (n === null ? undefined : String(n));
  return {
    q: texto === "" ? undefined : texto,
    categoria: texto_(f.categoria),
    juego: texto_(f.juego),
    plataforma: texto_(f.plataforma),
    condicion: f.condicion ?? undefined,
    precioMin: texto_(f.precioMin),
    precioMax: texto_(f.precioMax),
    ciudad: f.ciudad ?? undefined,
    verificados: f.soloVerificados ? "1" : undefined,
    orden: f.orden === SIN_FILTROS.orden ? undefined : f.orden,
  };
}

/** Texto estable del estado; sirve para saber si la URL y la pantalla ya coinciden. */
export function claveDeEstado(estado: EstadoBusqueda): string {
  return JSON.stringify(estadoAParams(estado));
}
