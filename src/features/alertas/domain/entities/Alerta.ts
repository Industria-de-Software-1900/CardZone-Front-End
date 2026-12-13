/** Máximo de alertas activas por cuenta (lo exige el backend con un 422). */
export const MAX_ALERTAS_ACTIVAS = 10;
export const MAX_TEXTO_ALERTA = 120;
export const MAX_CIUDAD_ALERTA = 80;

/** Alerta de búsqueda guardada (`AlertaDto`). `categoria` es el código del catálogo. */
export interface AlertaBusqueda {
  id: string;
  texto: string | null;
  categoria: string | null;
  condicion: string[];
  ciudad: string | null;
  precioMaximo: number | null;
  activa: boolean;
  creadoEn: string;
}

export interface NuevaAlerta {
  texto: string | null;
  categoria: string | null;
  condicion: string[];
  ciudad: string | null;
  precioMaximo: number | null;
}

export type TipoCategoriaAlerta = "carta" | "videojuego";

export interface CategoriaAlerta {
  id: string;
  codigo: string;
  nombre: string;
  tipo: TipoCategoriaAlerta | null;
}

export interface CondicionAlerta {
  codigo: string;
  nombre: string;
}

/** Opciones del formulario, desde `GET /api/v1/catalogos`. */
export interface OpcionesAlerta {
  categorias: CategoriaAlerta[];
  condiciones: Record<TipoCategoriaAlerta, CondicionAlerta[]>;
}

export const OPCIONES_ALERTA_VACIAS: OpcionesAlerta = {
  categorias: [],
  condiciones: { carta: [], videojuego: [] },
};

export const contarActivas = (alertas: readonly AlertaBusqueda[]): number =>
  alertas.filter((a) => a.activa).length;
