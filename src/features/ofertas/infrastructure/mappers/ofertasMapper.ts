import {
  esEstadoOferta,
  type Oferta,
  type RondaOferta,
} from "../../domain/entities/Oferta";
import type { OfertaDto, RondaOfertaDto } from "../dto/OfertasDto";

const texto = (v: unknown): string | null =>
  typeof v === "string" && v !== "" ? v : null;

const numero = (v: unknown): number | null =>
  typeof v === "number" && Number.isFinite(v) ? v : null;

const comoObjeto = <T>(v: unknown): T | null =>
  typeof v === "object" && v !== null && !Array.isArray(v) ? (v as T) : null;

function aRonda(data: unknown): RondaOferta | null {
  const dto = comoObjeto<RondaOfertaDto>(data);
  const autorId = texto(dto?.autorId);
  const monto = numero(dto?.monto);
  const creadaEn = texto(dto?.creadaEn);
  if (!autorId || monto === null || !creadaEn) return null;
  return { autorId, monto, creadaEn };
}

/** Respuesta del backend → oferta; `null` si faltan datos imprescindibles. */
export function aOferta(data: unknown): Oferta | null {
  const dto = comoObjeto<OfertaDto>(data);
  if (!dto) return null;
  const id = texto(dto.id);
  const publicacionId = texto(dto.publicacionId);
  const conversacionId = texto(dto.conversacionId);
  const compradorId = texto(dto.compradorId);
  const vendedorId = texto(dto.vendedorId);
  const precioPublicado = numero(dto.precioPublicado);
  const montoActual = numero(dto.montoActual);
  const creadaEn = texto(dto.creadaEn);
  if (
    !id ||
    !publicacionId ||
    !conversacionId ||
    !compradorId ||
    !vendedorId ||
    precioPublicado === null ||
    montoActual === null ||
    !creadaEn ||
    !esEstadoOferta(dto.estado)
  ) {
    return null;
  }
  const rondas = Array.isArray(dto.rondas)
    ? dto.rondas
        .map(aRonda)
        .filter((r): r is RondaOferta => r !== null)
        .sort((a, b) =>
          a.creadaEn < b.creadaEn ? -1 : a.creadaEn > b.creadaEn ? 1 : 0,
        )
    : [];
  const publicacion = comoObjeto<NonNullable<OfertaDto["publicacion"]>>(
    dto.publicacion,
  );
  return {
    id,
    publicacionId,
    conversacionId,
    compradorId,
    vendedorId,
    precioPublicado,
    montoActual,
    estado: dto.estado,
    rondas,
    venceEn: texto(dto.venceEn),
    pedidoId: texto(dto.pedidoId),
    creadaEn,
    publicacion: {
      titulo: texto(publicacion?.titulo) ?? "Anuncio",
      fotoUrl: texto(publicacion?.fotoUrl),
    },
  };
}

export function aListaOfertas(data: unknown): Oferta[] | null {
  if (!Array.isArray(data)) return null;
  return data.map(aOferta).filter((o): o is Oferta => o !== null);
}
