import {
  AHORA,
  COMPRADOR,
  oferta,
  OfertasFalso,
  VENDEDOR,
} from "../testing/dobles";
import {
  AceptarOferta,
  Contraofertar,
  HacerOferta,
  RechazarOferta,
} from "./CasosOfertas";

const reloj = () => AHORA;

describe("HacerOferta", () => {
  it("valida el monto antes de llamar al backend", async () => {
    const repo = new OfertasFalso([]);
    const r = await new HacerOferta(repo).ejecutar({
      publicacionId: "a1",
      precioPublicado: 1200,
      monto: "1300",
    });
    expect(r).toEqual({
      ok: false,
      error: {
        tipo: "invalido",
        mensaje: "La oferta debe ser menor al precio publicado (L 1,200.00).",
      },
    });
    expect(repo.llamadas).toEqual([]);
  });

  it("envía el monto ya convertido a número", async () => {
    const repo = new OfertasFalso([]);
    const r = await new HacerOferta(repo).ejecutar({
      publicacionId: "a1",
      precioPublicado: 1200,
      monto: "L 950.50",
    });
    expect(repo.llamadas).toEqual(["crear:a1:950.5"]);
    expect(r.ok && r.value.conversacionId).toBe("c1");
  });
});

describe("Aceptar y rechazar", () => {
  it("el vendedor acepta y se crea un solo pedido aunque acepte dos veces", async () => {
    const repo = new OfertasFalso();
    const aceptar = new AceptarOferta(repo, reloj);
    const r1 = await aceptar.ejecutar(oferta(), VENDEDOR);
    expect(r1.ok && r1.value).toMatchObject({
      estado: "Aceptada",
      pedidoId: "p1",
    });
    // El backend es idempotente; aunque la tarjeta siguiera desactualizada, no duplica.
    await repo.aceptar("o1");
    expect(repo.pedidosCreados).toBe(1);
  });

  it("el comprador no puede aceptar su propia oferta pendiente", async () => {
    const repo = new OfertasFalso();
    const r = await new AceptarOferta(repo, reloj).ejecutar(
      oferta(),
      COMPRADOR,
    );
    expect(r.ok).toBe(false);
    expect(!r.ok && r.error).toMatchObject({
      tipo: "conflicto",
      codigo: "NoEsSuTurno",
    });
    expect(repo.llamadas).toEqual([]);
  });

  it("una oferta resuelta no se vuelve a responder", async () => {
    const repo = new OfertasFalso();
    const rechazada = oferta({ estado: "Rechazada" });
    const r = await new AceptarOferta(repo, reloj).ejecutar(
      rechazada,
      VENDEDOR,
    );
    expect(!r.ok && r.error).toMatchObject({ codigo: "OfertaResuelta" });
    const r2 = await new RechazarOferta(repo, reloj).ejecutar(
      rechazada,
      VENDEDOR,
    );
    expect(!r2.ok && r2.error).toMatchObject({ codigo: "OfertaResuelta" });
    expect(repo.llamadas).toEqual([]);
  });

  it("una oferta vencida avisa que venció", async () => {
    const vencida = oferta({ venceEn: "2026-12-12T11:00:00.000Z" });
    const r = await new AceptarOferta(new OfertasFalso(), reloj).ejecutar(
      vencida,
      VENDEDOR,
    );
    expect(!r.ok && r.error).toMatchObject({ codigo: "OfertaVencida" });
  });

  it("alguien ajeno recibe sinPermiso", async () => {
    const r = await new RechazarOferta(new OfertasFalso(), reloj).ejecutar(
      oferta(),
      "intruso",
    );
    expect(!r.ok && r.error).toEqual({ tipo: "sinPermiso" });
  });
});

describe("Contraofertar", () => {
  it("el vendedor contraoferta dentro del rango y pasa el turno al comprador", async () => {
    const repo = new OfertasFalso();
    const r = await new Contraofertar(repo, reloj).ejecutar(
      oferta(),
      VENDEDOR,
      "1100",
    );
    expect(r.ok && r.value).toMatchObject({
      estado: "Contraofertada",
      montoActual: 1100,
    });
    expect(repo.llamadas).toEqual(["contraofertar:o1:1100"]);
  });

  it("rechaza una contraoferta fuera del rango sin llamar al backend", async () => {
    const repo = new OfertasFalso();
    const r = await new Contraofertar(repo, reloj).ejecutar(
      oferta(),
      VENDEDOR,
      "850",
    );
    expect(!r.ok && r.error).toEqual({
      tipo: "invalido",
      mensaje: "La contraoferta debe ser mayor a L 900.00.",
    });
    expect(repo.llamadas).toEqual([]);
  });

  it("el comprador responde la contraoferta con otro monto", async () => {
    const repo = new OfertasFalso([
      oferta({
        estado: "Contraofertada",
        montoActual: 1100,
        rondas: [
          { autorId: COMPRADOR, monto: 900, creadaEn: "2026-12-12T10:00:00Z" },
          { autorId: VENDEDOR, monto: 1100, creadaEn: "2026-12-12T11:00:00Z" },
        ],
      }),
    ]);
    const r = await new Contraofertar(repo, reloj).ejecutar(
      repo.ofertas[0],
      COMPRADOR,
      "1000",
    );
    expect(r.ok && r.value).toMatchObject({
      estado: "Pendiente",
      montoActual: 1000,
    });
  });
});
