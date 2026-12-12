import { fail, ok, type Result } from "../../../core/result/Result";
import type { Oferta } from "../domain/entities/Oferta";
import type { OfertasFallo } from "../domain/errors/OfertasFallo";
import type { OfertasRepository } from "../domain/repositories/OfertasRepository";

/** Dobles de prueba (solo para tests): no se usan en la app. */
export const COMPRADOR = "comprador-1";
export const VENDEDOR = "vendedor-1";
export const AHORA = new Date("2026-12-12T12:00:00.000Z");

/** Oferta pendiente de L 900 sobre un anuncio de L 1,200; vence mañana. */
export const oferta = (cambios: Partial<Oferta> = {}): Oferta => ({
  id: "o1",
  publicacionId: "a1",
  conversacionId: "c1",
  compradorId: COMPRADOR,
  vendedorId: VENDEDOR,
  precioPublicado: 1200,
  montoActual: 900,
  estado: "Pendiente",
  rondas: [
    { autorId: COMPRADOR, monto: 900, creadaEn: "2026-12-12T10:00:00.000Z" },
  ],
  venceEn: "2026-12-13T10:00:00.000Z",
  pedidoId: null,
  creadaEn: "2026-12-12T10:00:00.000Z",
  publicacion: { titulo: "Charizard Base Set", fotoUrl: null },
  ...cambios,
});

type Respuesta = Result<Oferta, OfertasFallo>;

/** Repositorio en memoria que registra las llamadas y simula un backend idempotente. */
export class OfertasFalso implements OfertasRepository {
  llamadas: string[] = [];
  pedidosCreados = 0;
  /** Si se define, la próxima respuesta de una acción falla con este error. */
  falloSiguiente: OfertasFallo | null = null;
  /** Retiene la respuesta hasta llamar `liberar()` (para probar el doble toque). */
  retener = false;
  private pendientes: (() => void)[] = [];

  constructor(public ofertas: Oferta[] = [oferta()]) {}

  liberar() {
    this.pendientes.splice(0).forEach((f) => f());
  }

  private responder(valor: () => Respuesta): Promise<Respuesta> {
    const resolver = (): Respuesta => {
      if (this.falloSiguiente) {
        const error = this.falloSiguiente;
        this.falloSiguiente = null;
        return fail(error);
      }
      return valor();
    };
    if (!this.retener) return Promise.resolve(resolver());
    return new Promise((r) => this.pendientes.push(() => r(resolver())));
  }

  private cambiar(id: string, cambios: Partial<Oferta>): Respuesta {
    const actual = this.ofertas.find((o) => o.id === id);
    if (!actual) return fail({ tipo: "noEncontrada" });
    const nueva = { ...actual, ...cambios };
    this.ofertas = this.ofertas.map((o) => (o.id === id ? nueva : o));
    return ok(nueva);
  }

  crear(publicacionId: string, monto: number) {
    this.llamadas.push(`crear:${publicacionId}:${monto}`);
    return this.responder(() => {
      const nueva = oferta({
        id: `o${this.ofertas.length + 1}`,
        publicacionId,
        montoActual: monto,
      });
      this.ofertas.push(nueva);
      return ok(nueva);
    });
  }

  async obtener(id: string) {
    const encontrada = this.ofertas.find((o) => o.id === id);
    return encontrada
      ? ok(encontrada)
      : fail<OfertasFallo>({ tipo: "noEncontrada" });
  }

  async listarDeConversacion(conversacionId: string) {
    this.llamadas.push(`listar:${conversacionId}`);
    return ok(this.ofertas.filter((o) => o.conversacionId === conversacionId));
  }

  aceptar(id: string) {
    this.llamadas.push(`aceptar:${id}`);
    return this.responder(() => {
      const actual = this.ofertas.find((o) => o.id === id);
      // Idempotente como el backend: la segunda aceptación devuelve el mismo pedido.
      if (actual?.estado === "Aceptada") return ok(actual);
      this.pedidosCreados++;
      return this.cambiar(id, {
        estado: "Aceptada",
        pedidoId: `p${this.pedidosCreados}`,
      });
    });
  }

  rechazar(id: string) {
    this.llamadas.push(`rechazar:${id}`);
    return this.responder(() => this.cambiar(id, { estado: "Rechazada" }));
  }

  contraofertar(id: string, monto: number) {
    this.llamadas.push(`contraofertar:${id}:${monto}`);
    return this.responder(() => {
      const actual = this.ofertas.find((o) => o.id === id);
      if (!actual) return fail({ tipo: "noEncontrada" });
      const autorId =
        actual.estado === "Pendiente" ? actual.vendedorId : actual.compradorId;
      return this.cambiar(id, {
        estado: actual.estado === "Pendiente" ? "Contraofertada" : "Pendiente",
        montoActual: monto,
        rondas: [
          ...actual.rondas,
          { autorId, monto, creadaEn: AHORA.toISOString() },
        ],
      });
    });
  }
}
