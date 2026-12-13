import { aConversacion, aMensaje } from "./mensajesMapper";

const conversacion = {
  id: "c1",
  publicacion: { id: "a1", titulo: "Charizard", precio: 100 },
  interlocutor: { id: "u2", nombreUsuario: "ana" },
  ultimoMensaje: null,
  noLeidos: 0,
};

describe("mapper de riesgo y bloqueo", () => {
  it("sin los campos nuevos, todo sigue normal", () => {
    expect(aConversacion(conversacion)?.bloqueo).toBe("ninguno");
    const m = aMensaje(
      {
        id: "m1",
        conversacionId: "c1",
        autorId: "u2",
        texto: "hola",
        enviadoEn: "2026-12-01T10:00:00Z",
      },
      "u1",
    );
    expect(m?.marcadoRiesgo).toBe(false);
  });

  it("lee quién bloqueó", () => {
    expect(
      aConversacion({ ...conversacion, bloqueadoPorMi: true })?.bloqueo,
    ).toBe("yo");
    expect(
      aConversacion({ ...conversacion, bloqueadoPorOtro: true })?.bloqueo,
    ).toBe("otro");
  });

  it("lee el marcado de riesgo", () => {
    const m = aMensaje(
      {
        id: "m1",
        conversacionId: "c1",
        autorId: "u2",
        texto: "pague por fuera",
        marcadoRiesgo: true,
        enviadoEn: "2026-12-01T10:00:00Z",
      },
      "u1",
    );
    expect(m?.marcadoRiesgo).toBe(true);
  });
});
