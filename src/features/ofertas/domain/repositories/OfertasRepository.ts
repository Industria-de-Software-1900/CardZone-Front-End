import type { Result } from "../../../../core/result/Result";
import type { Oferta } from "../entities/Oferta";
import type { OfertasFallo } from "../errors/OfertasFallo";

/** Puerto de acceso a las ofertas (contrato `docs/api/contrato-ofertas.md`). */
export interface OfertasRepository {
  /** Crea la oferta y abre (o reutiliza) la conversación con el vendedor. */
  crear(
    publicacionId: string,
    monto: number,
  ): Promise<Result<Oferta, OfertasFallo>>;
  obtener(id: string): Promise<Result<Oferta, OfertasFallo>>;
  listarDeConversacion(
    conversacionId: string,
  ): Promise<Result<Oferta[], OfertasFallo>>;
  /** Idempotente: aceptar de nuevo devuelve el mismo pedido, sin duplicarlo. */
  aceptar(id: string): Promise<Result<Oferta, OfertasFallo>>;
  rechazar(id: string): Promise<Result<Oferta, OfertasFallo>>;
  contraofertar(
    id: string,
    monto: number,
  ): Promise<Result<Oferta, OfertasFallo>>;
}
