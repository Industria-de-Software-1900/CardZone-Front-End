import {
  esEstadoPago,
  type Comprobante,
  type PagoPedido,
} from "../../domain/entities/PagoPedido";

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

const MIME_POR_EXTENSION: Record<string, string> = {
  pdf: "application/pdf",
  png: "image/png",
  webp: "image/webp",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
};

function mimeDesdeUrl(url: string): string {
  const extension = url.split(/[?#]/)[0]?.split(".").pop()?.toLowerCase();
  return (extension && MIME_POR_EXTENSION[extension]) || "image/jpeg";
}

function aComprobante(dto: unknown): Comprobante | null {
  if (!esObjeto(dto)) return null;
  const url = texto(dto.url);
  if (!url) return null;
  return {
    url,
    mimeType: texto(dto.tipoContenido, dto.mimeType) ?? mimeDesdeUrl(url),
    nombre: texto(dto.nombre, dto.nombreArchivo) ?? "comprobante",
    subidoEn: texto(dto.subidoEn, dto.creadoEn),
  };
}

/** PagoPedidoDto → PagoPedido (contrato supuesto de [BE] HU-10.1). */
export function aPagoPedido(data: unknown): PagoPedido | null {
  if (!esObjeto(data)) return null;
  const pedidoId = texto(data.pedidoId, data.id);
  const rol = String(data.rol ?? "").toLowerCase();
  const total = Number(data.total);
  if (
    !pedidoId ||
    (rol !== "comprador" && rol !== "vendedor") ||
    !esEstadoPago(data.estado) ||
    !Number.isFinite(total)
  ) {
    return null;
  }
  return {
    pedidoId,
    rol,
    total,
    estado: data.estado,
    comprobante: aComprobante(data.comprobante),
    venceEn: texto(data.venceEn, data.plazoConfirmacion),
    motivoRechazo: texto(data.motivoRechazo),
  };
}
