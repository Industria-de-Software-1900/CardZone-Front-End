import {
  esEstadoPedido,
  type PaginaPedidos,
  type PedidoResumen,
} from "../../domain/entities/Pedido";

type Json = Record<string, unknown>;

const esObjeto = (v: unknown): v is Json =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const texto = (...valores: unknown[]): string | null => {
  for (const v of valores) {
    if (typeof v === "string" && v.trim()) return v;
    if (typeof v === "number") return String(v);
  }
  return null;
};

const numero = (v: unknown): number | null => {
  const n = typeof v === "string" ? Number(v) : v;
  return typeof n === "number" && Number.isFinite(n) ? n : null;
};

const nombreDe = (v: unknown): string | null =>
  esObjeto(v) ? texto(v.nombreUsuario, v.nombre) : texto(v);

/**
 * PedidoResumenDto → PedidoResumen. Tolera nombres alternativos mientras el
 * contrato de [BE] HU-05.3 no esté publicado. Devuelve null si falta lo esencial.
 */
export function aPedidoResumen(dto: unknown): PedidoResumen | null {
  if (!esObjeto(dto)) return null;
  const publicacion = esObjeto(dto.publicacion) ? dto.publicacion : {};
  const id = texto(dto.id);
  const total = numero(dto.total);
  if (id === null || total === null || !esEstadoPedido(dto.estado)) {
    return null;
  }
  return {
    id,
    publicacionId: texto(dto.publicacionId, publicacion.id) ?? "",
    titulo:
      texto(dto.titulo, dto.tituloPublicacion, publicacion.titulo) ??
      "Publicación",
    fotoUrl: texto(
      dto.fotoUrl,
      dto.fotoPortadaUrl,
      publicacion.fotoUrl,
      publicacion.fotoPortadaUrl,
    ),
    total,
    estado: dto.estado,
    creadoEn: texto(dto.creadoEn, dto.fecha) ?? "",
    metodoPago: texto(dto.metodoPago),
    contraparte:
      nombreDe(dto.contraparte) ??
      nombreDe(dto.vendedor) ??
      nombreDe(dto.comprador) ??
      "",
  };
}

/** PaginadoResponse<PedidoResumenDto>. Las filas inválidas se omiten. */
export function aPaginaPedidos(data: unknown): PaginaPedidos | null {
  if (!esObjeto(data) || !Array.isArray(data.items)) return null;
  const items = data.items
    .map(aPedidoResumen)
    .filter((p): p is PedidoResumen => p !== null);
  return {
    items,
    pagina: numero(data.pagina) ?? 1,
    tamanoPagina: numero(data.tamanoPagina) ?? (items.length || 1),
    total: numero(data.total) ?? items.length,
  };
}
