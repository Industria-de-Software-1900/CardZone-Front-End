import type { Deseo, PaginaDeseos } from "../../domain/entities/Deseo";

function objeto(valor: unknown): Record<string, unknown> | null {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor)
    ? (valor as Record<string, unknown>)
    : null;
}

const texto = (valor: unknown): string =>
  typeof valor === "string" ? valor : "";

export function aDeseo(dto: unknown): Deseo | null {
  const d = objeto(dto);
  if (!d || typeof d.publicacionId !== "string" || d.publicacionId === "") {
    return null;
  }
  return {
    publicacionId: d.publicacionId,
    titulo: texto(d.titulo),
    precio: typeof d.precio === "number" ? d.precio : null,
    modalidad: texto(d.modalidad),
    estado: texto(d.estado),
    disponible: d.disponible === true,
    fotoUrl:
      typeof d.fotoUrl === "string" && d.fotoUrl !== "" ? d.fotoUrl : null,
    agregadoEn: texto(d.agregadoEn),
  };
}

/** `PaginadoResponse<DeseoDto>` → página de deseos; `null` si no tiene la forma esperada. */
export function aPaginaDeseos(dto: unknown): PaginaDeseos | null {
  const d = objeto(dto);
  if (!d || !Array.isArray(d.items)) return null;
  const items: Deseo[] = [];
  for (const item of d.items) {
    const deseo = aDeseo(item);
    if (deseo) items.push(deseo);
  }
  return {
    items,
    pagina: typeof d.pagina === "number" ? d.pagina : 1,
    total: typeof d.total === "number" ? d.total : items.length,
  };
}
