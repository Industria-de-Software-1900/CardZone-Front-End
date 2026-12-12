/** Formas JSON del contrato `docs/api/contrato-ofertas.md` (camelCase). */
export interface RondaOfertaDto {
  autorId?: unknown;
  monto?: unknown;
  creadaEn?: unknown;
}

export interface OfertaDto {
  id?: unknown;
  publicacionId?: unknown;
  conversacionId?: unknown;
  compradorId?: unknown;
  vendedorId?: unknown;
  precioPublicado?: unknown;
  montoActual?: unknown;
  estado?: unknown;
  rondas?: unknown;
  venceEn?: unknown;
  pedidoId?: unknown;
  creadaEn?: unknown;
  publicacion?: { titulo?: unknown; fotoUrl?: unknown } | null;
}

/** Cuerpo de `POST /api/v1/ofertas`. */
export interface CrearOfertaDto {
  publicacionId: string;
  monto: number;
}

/** Cuerpo de `POST /api/v1/ofertas/{id}/contraofertar`. */
export interface ContraofertaDto {
  monto: number;
}
