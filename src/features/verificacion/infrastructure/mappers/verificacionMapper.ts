import type { TipoCondicion } from "../../../../core/condicion/condicion";
import type {
  PaginaSolicitudes,
  SolicitudPendiente,
  SolicitudVerificacion,
} from "../../domain/entities/SolicitudVerificacion";

type Json = Record<string, unknown>;

const obj = (v: unknown): Json | null =>
  typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Json) : null;

const txt = (...valores: unknown[]): string | null => {
  for (const v of valores) {
    if (typeof v === "string" && v.trim()) return v;
    if (typeof v === "number") return String(v);
  }
  return null;
};

const num = (v: unknown, porDefecto: number) =>
  typeof v === "number" && Number.isFinite(v) ? v : porDefecto;

function tipoDe(v: unknown): TipoCondicion | null {
  const t = typeof v === "string" ? v.toLowerCase() : "";
  return t === "carta" || t === "videojuego" ? t : null;
}

export function aSolicitudPendiente(dto: unknown): SolicitudPendiente | null {
  const o = obj(dto);
  const id = txt(o?.id);
  const tipo = tipoDe(o?.tipo ?? obj(o?.categoria)?.tipo);
  if (!o || !id || !tipo) return null;
  const vendedor = obj(o.vendedor);
  return {
    id,
    publicacionId: txt(o.publicacionId) ?? "",
    titulo: txt(o.titulo) ?? "Publicación",
    fotoUrl: txt(o.fotoUrl, o.fotoPrincipal),
    tipo,
    condicionDeclarada: txt(o.condicionDeclarada) ?? "",
    solicitadaEn: txt(o.solicitadaEn, o.creadoEn) ?? "",
    vendedor: txt(vendedor?.nombreUsuario, o.vendedor) ?? "",
  };
}

export function aPaginaSolicitudes(data: unknown): PaginaSolicitudes | null {
  const o = obj(data);
  if (!o || !Array.isArray(o.items)) return null;
  const items = o.items
    .map(aSolicitudPendiente)
    .filter((s): s is SolicitudPendiente => s !== null);
  return {
    items,
    pagina: num(o.pagina, 1),
    tamanoPagina: num(o.tamanoPagina, items.length || 1),
    total: num(o.total, items.length),
  };
}

export function aSolicitudVerificacion(
  data: unknown,
): SolicitudVerificacion | null {
  const o = obj(data);
  const id = txt(o?.id);
  const tipo = tipoDe(o?.tipo ?? obj(o?.categoria)?.tipo);
  if (!o || !id || !tipo) return null;
  const fotos = (Array.isArray(o.fotos) ? o.fotos : [])
    .map((f) => {
      const foto = obj(f);
      const url = txt(foto?.url);
      return url
        ? {
            url,
            esReverso: foto?.esReverso === true,
            orden: num(foto?.orden, 0),
          }
        : null;
    })
    .filter((f): f is { url: string; esReverso: boolean; orden: number } => !!f)
    .sort((a, b) => a.orden - b.orden)
    .map(({ url, esReverso }) => ({ url, esReverso }));
  return {
    id,
    publicacionId: txt(o.publicacionId) ?? "",
    titulo: txt(o.titulo) ?? "Publicación",
    descripcion: txt(o.descripcion),
    tipo,
    condicionDeclarada: txt(o.condicionDeclarada) ?? "",
    fotos,
    solicitadaEn: txt(o.solicitadaEn, o.creadoEn) ?? "",
  };
}
