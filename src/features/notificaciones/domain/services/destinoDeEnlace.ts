/** Pantalla de la app a la que lleva el `enlace` de un aviso. */
export type DestinoNotificacion =
  | { pantalla: "SeguimientoPedido"; id: string }
  | { pantalla: "DetallePublicacion"; id: string };

const PREFIJO_PEDIDO = "/pedidos/";
const PREFIJO_PUBLICACION = "/publicaciones/";

const idDe = (enlace: string, prefijo: string): string | null => {
  if (!enlace.startsWith(prefijo)) return null;
  const id = enlace.slice(prefijo.length).split(/[/?#]/)[0] ?? "";
  return id === "" ? null : id;
};

/** Convierte la ruta interna del backend en una pantalla; los enlaces desconocidos no llevan a ningún lado. */
export function destinoDeEnlace(
  enlace: string | null,
): DestinoNotificacion | null {
  if (!enlace) return null;
  const pedido = idDe(enlace, PREFIJO_PEDIDO);
  if (pedido) return { pantalla: "SeguimientoPedido", id: pedido };
  const publicacion = idDe(enlace, PREFIJO_PUBLICACION);
  if (publicacion) return { pantalla: "DetallePublicacion", id: publicacion };
  return null;
}
