import type { HttpClient } from "../core/http/HttpClient";
import {
  AceptarOferta,
  Contraofertar,
  HacerOferta,
  ListarOfertasDeConversacion,
  RechazarOferta,
} from "../features/ofertas/application/CasosOfertas";
import { HttpOfertasRepository } from "../features/ofertas/infrastructure/HttpOfertasRepository";
import type { DependenciasOfertas } from "../features/ofertas/presentation/DependenciasOfertas";

/** Raíz de composición (IoC) de las ofertas entre comprador y vendedor (HU-07.2). */
export function crearDependenciasOfertas(
  http: HttpClient,
): DependenciasOfertas {
  const repo = new HttpOfertasRepository(http);
  return {
    hacerOferta: new HacerOferta(repo),
    listarDeConversacion: new ListarOfertasDeConversacion(repo),
    aceptar: new AceptarOferta(repo),
    rechazar: new RechazarOferta(repo),
    contraofertar: new Contraofertar(repo),
  };
}
