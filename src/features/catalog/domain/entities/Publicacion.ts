export type TipoCategoria = "carta" | "videojuego";

/** Modalidades del backend: Venta, Trade o VentaTrade. */
export type Modalidad = "Venta" | "Trade" | "VentaTrade";

/** Resumen de un anuncio para listados (portada, búsqueda y similares). */
export interface TarjetaPublicacion {
  id: string;
  titulo: string;
  /** null en anuncios solo Trade. */
  precio: number | null;
  modalidad: Modalidad;
  fotoUrl: string | null;
  /** Condición verificada si existe; si no, la declarada. */
  condicion: string;
  verificada: boolean;
  ciudad: string;
}

export interface SeccionPortada {
  /** cartas | videojuegos | recientes */
  clave: string;
  titulo: string;
  publicaciones: TarjetaPublicacion[];
}

export interface Pagina<T> {
  items: T[];
  pagina: number;
  tamanoPagina: number;
  total: number;
}

export const hayMasPaginas = (p: Pagina<unknown>): boolean =>
  p.pagina * p.tamanoPagina < p.total;

export interface VendedorResumen {
  id: string;
  nombreUsuario: string;
  fotoUrl: string | null;
  calificacion: number | null;
  ventasCompletadas: number;
}

export interface DetalleCarta {
  juego: string;
  setEdicion: string;
  numeroCarta: string | null;
  idioma: string;
  graduada: boolean;
}

export interface DetalleVideojuego {
  plataforma: string;
  region: string;
  contenidoCaja: string | null;
}

export interface DetallePublicacion {
  id: string;
  titulo: string;
  descripcion: string | null;
  categoria: { id: string; nombre: string; tipo: TipoCategoria | null };
  condicionDeclarada: string;
  condicionVerificada: string | null;
  precio: number | null;
  modalidad: Modalidad;
  metodosPago: string[];
  tipoEntrega: string[];
  costoEnvio: number;
  ciudad: string;
  /** Ordenadas por `orden` (1 = frente). */
  fotos: { id: string; url: string }[];
  carta: DetalleCarta | null;
  videojuego: DetalleVideojuego | null;
  vendedor: VendedorResumen;
}

const ETIQUETAS_PAGO: Record<string, string> = {
  Transferencia: "Transferencia",
  Efectivo: "Efectivo",
  ContraEntrega: "Contra entrega",
};

const ETIQUETAS_ENTREGA: Record<string, string> = {
  EnPersona: "En persona",
  Encomienda: "Encomienda",
};

export const etiquetaPago = (codigo: string) =>
  ETIQUETAS_PAGO[codigo] ?? codigo;
export const etiquetaEntrega = (codigo: string) =>
  ETIQUETAS_ENTREGA[codigo] ?? codigo;

export const aceptaVenta = (m: Modalidad) =>
  m === "Venta" || m === "VentaTrade";
export const aceptaTrade = (m: Modalidad) =>
  m === "Trade" || m === "VentaTrade";

/** Datos propios de la categoría como pares etiqueta/valor. */
export function datosDeCategoria(d: DetallePublicacion): [string, string][] {
  const filas: [string, string | null][] = [
    ["Categoría", d.categoria.nombre || null],
  ];
  if (d.carta) {
    filas.push(
      ["Juego", d.carta.juego],
      ["Set / edición", d.carta.setEdicion],
      ["Número", d.carta.numeroCarta],
      ["Idioma", d.carta.idioma],
      ["Graduada", d.carta.graduada ? "Sí" : "No"],
    );
  }
  if (d.videojuego) {
    filas.push(
      ["Plataforma", d.videojuego.plataforma],
      ["Región", d.videojuego.region],
      ["Contenido", d.videojuego.contenidoCaja],
    );
  }
  return filas.filter((f): f is [string, string] => !!f[1]);
}
