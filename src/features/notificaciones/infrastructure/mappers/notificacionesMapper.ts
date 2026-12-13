import type {
  Notificacion,
  PaginaNotificaciones,
  PreferenciaNotificacion,
} from "../../domain/entities/Notificacion";

function objeto(valor: unknown): Record<string, unknown> | null {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor)
    ? (valor as Record<string, unknown>)
    : null;
}

const texto = (valor: unknown): string =>
  typeof valor === "string" ? valor : "";

export function aNotificacion(dto: unknown): Notificacion | null {
  const d = objeto(dto);
  if (!d || typeof d.id !== "string" || d.id === "") return null;
  return {
    id: d.id,
    tipo: texto(d.tipo),
    titulo: texto(d.titulo),
    texto: texto(d.texto),
    enlace: typeof d.enlace === "string" && d.enlace !== "" ? d.enlace : null,
    creadaEn: texto(d.creadaEn),
    leidaEn: typeof d.leidaEn === "string" ? d.leidaEn : null,
  };
}

export function aPaginaNotificaciones(
  dto: unknown,
): PaginaNotificaciones | null {
  const d = objeto(dto);
  if (!d || !Array.isArray(d.items)) return null;
  const items: Notificacion[] = [];
  for (const item of d.items) {
    const n = aNotificacion(item);
    if (n) items.push(n);
  }
  return {
    items,
    pagina: typeof d.pagina === "number" ? d.pagina : 1,
    total: typeof d.total === "number" ? d.total : items.length,
  };
}

export function aCantidadNoLeidas(dto: unknown): number | null {
  const cantidad = objeto(dto)?.cantidad;
  return typeof cantidad === "number" && cantidad >= 0 ? cantidad : null;
}

export function aPreferencias(dto: unknown): PreferenciaNotificacion[] | null {
  if (!Array.isArray(dto)) return null;
  const lista: PreferenciaNotificacion[] = [];
  for (const item of dto) {
    const p = objeto(item);
    if (!p || typeof p.tipo !== "string" || p.tipo === "") continue;
    lista.push({
      tipo: p.tipo,
      descripcion: texto(p.descripcion) || p.tipo,
      obligatoria: p.obligatoria === true,
      app: p.app === true,
      correo: p.correo === true,
      push: p.push === true,
    });
  }
  return lista;
}

/** `detail` o `title` de un `ProblemDetails`. */
export function mensajeDeProblema(data: unknown, porDefecto: string): string {
  const o = objeto(data);
  const detalle = o?.detail ?? o?.title;
  return typeof detalle === "string" && detalle.trim() !== ""
    ? detalle
    : porDefecto;
}
