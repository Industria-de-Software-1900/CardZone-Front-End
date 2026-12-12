import { validarTextoMensaje } from "../validation/reglasMensaje";
import type { Mensaje } from "../entities/Mensaje";
import {
  formatearHora,
  formatearHoraConversacion,
  integrarMensaje,
  textoContador,
  totalNoLeidos,
} from "./conversacion";

const m = (id: string, enviadoEn: string): Mensaje => ({
  id,
  conversacionId: "c",
  esMio: true,
  texto: id,
  fotoUrl: null,
  enviadoEn,
  estado: "enviado",
});

describe("integrarMensaje", () => {
  it("ordena por fecha y no repite el mismo id", () => {
    const lista = integrarMensaje(
      [m("a", "2026-12-12T10:00:00.000Z")],
      m("b", "2026-12-12T09:00:00.000Z"),
    );
    expect(lista.map((x) => x.id)).toEqual(["b", "a"]);
    expect(
      integrarMensaje(lista, m("a", "2026-12-12T10:00:00.000Z")),
    ).toHaveLength(2);
  });
});

describe("contadores y horas", () => {
  it("suma los no leídos y limita el texto a 9+", () => {
    expect(totalNoLeidos([{ noLeidos: 2 }, { noLeidos: 3 }])).toBe(5);
    expect(textoContador(3)).toBe("3");
    expect(textoContador(10)).toBe("9+");
  });

  it("formatea la hora en 12 horas", () => {
    expect(formatearHora(new Date(2026, 11, 12, 15, 5))).toBe("3:05 p. m.");
    expect(formatearHora(new Date(2026, 11, 12, 0, 30))).toBe("12:30 a. m.");
  });

  it("hoy muestra la hora, ayer «Ayer» y antes «11 dic»", () => {
    const ahora = new Date(2026, 11, 12, 18, 0);
    expect(
      formatearHoraConversacion(
        new Date(2026, 11, 12, 9, 15).toISOString(),
        ahora,
      ),
    ).toBe("9:15 a. m.");
    expect(
      formatearHoraConversacion(
        new Date(2026, 11, 11, 9, 15).toISOString(),
        ahora,
      ),
    ).toBe("Ayer");
    expect(
      formatearHoraConversacion(
        new Date(2026, 11, 3, 9, 15).toISOString(),
        ahora,
      ),
    ).toBe("3 dic");
  });
});

describe("validarTextoMensaje", () => {
  it("rechaza vacío y exceso, y recorta espacios", () => {
    expect(validarTextoMensaje("   ")).toEqual({
      ok: false,
      mensaje: "Escriba un mensaje.",
    });
    expect(validarTextoMensaje("x".repeat(1001)).ok).toBe(false);
    expect(validarTextoMensaje("  hola ")).toEqual({ ok: true, texto: "hola" });
  });
});
