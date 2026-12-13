import React from "react";
import { act, create } from "react-test-renderer";
import { fail, ok } from "../../../../core/result/Result";
import {
  puedeEscribir,
  textoBloqueo,
} from "../../domain/services/riesgoYBloqueo";
import { useBloqueoConversacion } from "./useBloqueoConversacion";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

function montar(casos: Parameters<typeof useBloqueoConversacion>[0]) {
  let valor!: ReturnType<typeof useBloqueoConversacion>;
  function Prueba() {
    valor = useBloqueoConversacion(casos, "u2", "ninguno");
    return null;
  }
  act(() => {
    create(React.createElement(Prueba));
  });
  return () => valor;
}

describe("useBloqueoConversacion", () => {
  it("bloquea y desbloquea cambiando el estado", async () => {
    const casos = {
      bloquear: { ejecutar: jest.fn(async () => ok(true as const)) },
      desbloquear: { ejecutar: jest.fn(async () => ok(true as const)) },
    };
    const vm = montar(casos as never);
    await act(async () => {
      await vm().bloquear();
    });
    expect(casos.bloquear.ejecutar).toHaveBeenCalledWith("u2");
    expect(vm().bloqueo).toBe("yo");
    await act(async () => {
      await vm().desbloquear();
    });
    expect(vm().bloqueo).toBe("ninguno");
  });

  it("si el servidor rechaza, mantiene el estado y muestra el mensaje", async () => {
    const casos = {
      bloquear: {
        ejecutar: jest.fn(async () =>
          fail({ tipo: "invalido" as const, mensaje: "No se puede." }),
        ),
      },
      desbloquear: { ejecutar: jest.fn() },
    };
    const vm = montar(casos as never);
    await act(async () => {
      await vm().bloquear();
    });
    expect(vm().bloqueo).toBe("ninguno");
    expect(vm().error).toBe("No se puede.");
  });
});

describe("reglas de bloqueo", () => {
  it("solo se puede escribir sin bloqueo", () => {
    expect(puedeEscribir("ninguno")).toBe(true);
    expect(puedeEscribir("yo")).toBe(false);
    expect(puedeEscribir("otro")).toBe(false);
  });

  it("el aviso depende de quién bloqueó", () => {
    expect(textoBloqueo("yo", "ana")).toContain("Usted bloqueó a ana");
    expect(textoBloqueo("otro", "ana")).toContain("No puede enviar");
    expect(textoBloqueo("ninguno", "ana")).toBeNull();
  });
});
