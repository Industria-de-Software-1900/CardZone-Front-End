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

export { hayMasPaginas, type Pagina } from "../../../../core/paginacion/Pagina";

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
  /** `Activa`, `Pausada`, `EnNegociacion`, `Vendida` u `Oculta` (valores del backend). */
  estado: string;
  categoria: { id: string; nombre: string; tipo: TipoCategoria | null };
  condicionDeclarada: string;
  condicionVerificada: string | null;
  precio: number | null;
  modalidad: Modalidad;
  metodosPago: string[];
  tipoEntrega: string[];
  costoEnvio: number;
  ciudad: string;
  /** Ordenadas por `orden`; `esReverso` marca la foto del reverso. */
  fotos: { id: string; url: string; esReverso: boolean }[];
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

/** «Proponer trade» queda fuera del MVP; cuando exista el flujo basta con encenderlo. */
export const TRADE_HABILITADO = false;

export const ESTADO_ACTIVA = "Activa";

export const esActiva = (estado: string) => estado === ESTADO_ACTIVA;

const ETIQUETAS_ESTADO: Record<string, string> = {
  Pausada: "pausado",
  EnNegociacion: "en negociación",
  Vendida: "vendido",
  Oculta: "no disponible",
};

/** Cómo decir el estado de un anuncio que no está activo. */
export const etiquetaEstado = (estado: string) =>
  ETIQUETAS_ESTADO[estado] ?? "no disponible";

export interface AccionesDisponibles {
  comprar: boolean;
  hacerOferta: boolean;
  proponerTrade: boolean;
  escribirVendedor: boolean;
}

/**
 * Qué botones corresponden según modalidad y estado: solo se compra u oferta un anuncio
 * activo que se vende; escribir al vendedor siempre está disponible.
 */
export function accionesDisponibles(
  modalidad: Modalidad,
  estado: string,
): AccionesDisponibles {
  const activa = esActiva(estado);
  return {
    comprar: activa && aceptaVenta(modalidad),
    hacerOferta: activa && aceptaVenta(modalidad),
    proponerTrade: TRADE_HABILITADO && activa && aceptaTrade(modalidad),
    escribirVendedor: true,
  };
}

export interface EtiquetaCondicion {
  codigo: string;
  verificada: boolean;
  /** La declarada por el vendedor, solo si el verificador la cambió (HU-04.2). */
  declarada: string | null;
}

/**
 * La condición verificada manda (hay reporte auténtico); si no existe se
 * muestra la declarada como tal.
 */
export function etiquetaCondicion(
  d: Pick<DetallePublicacion, "condicionDeclarada" | "condicionVerificada">,
): EtiquetaCondicion {
  if (!d.condicionVerificada) {
    return { codigo: d.condicionDeclarada, verificada: false, declarada: null };
  }
  const cambio =
    d.condicionDeclarada.trim().toUpperCase() !==
    d.condicionVerificada.trim().toUpperCase();
  return {
    codigo: d.condicionVerificada,
    verificada: true,
    declarada: cambio && d.condicionDeclarada ? d.condicionDeclarada : null,
  };
}
