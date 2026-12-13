import { HttpClient } from "../../../core/http/HttpClient";
import type { ListaDeseosRepository } from "../domain/repositories/PublicacionesRepository";

const RUTA_DESEOS = "/api/v1/deseos";
const TAMANO_PAGINA = 50;
/** Tope de páginas al buscar un anuncio en la lista, para no encadenar peticiones sin fin. */
const MAX_PAGINAS = 20;

const esObjeto = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/**
 * Lista de deseos de la cuenta (HU-03.4) para el corazón del detalle.
 * El backend no tiene «¿está este anuncio?», así que se recorre la lista paginada.
 * Si algo falla, el corazón se queda como estaba.
 */
export class HttpListaDeseos implements ListaDeseosRepository {
  constructor(private readonly http: HttpClient) {}

  async contiene(publicacionId: string): Promise<boolean> {
    try {
      for (let pagina = 1; pagina <= MAX_PAGINAS; pagina++) {
        const { status, data } = await this.http.send({
          method: "GET",
          path: `${RUTA_DESEOS}?Pagina=${pagina}&TamanoPagina=${TAMANO_PAGINA}`,
        });
        if (status !== 200 || !esObjeto(data)) return false;
        const { items, total } = data;
        if (!Array.isArray(items)) return false;
        const encontrado = items.some(
          (i) => esObjeto(i) && i.publicacionId === publicacionId,
        );
        if (encontrado) return true;
        const vistos = pagina * TAMANO_PAGINA;
        if (items.length < TAMANO_PAGINA) return false;
        if (typeof total === "number" && vistos >= total) return false;
      }
      return false;
    } catch {
      return false;
    }
  }

  async alternar(publicacionId: string): Promise<boolean> {
    const estaba = await this.contiene(publicacionId);
    try {
      const { status } = await this.http.send({
        method: estaba ? "DELETE" : "PUT",
        path: `${RUTA_DESEOS}/${encodeURIComponent(publicacionId)}`,
      });
      return status === 204 || status === 200 ? !estaba : estaba;
    } catch {
      return estaba;
    }
  }
}
