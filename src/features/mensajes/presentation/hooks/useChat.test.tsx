import React from "react";
import { act, create } from "react-test-renderer";
import { ok } from "../../../../core/result/Result";
import type { Camara } from "../../../publicar/application/Camara";
import {
  CargarConversacion,
  EnviarMensajeFoto,
  EnviarMensajeTexto,
  MarcarConversacionLeida,
} from "../../application/CasosMensajes";
import {
  ConexionChatFalsa,
  ConversacionesFalso,
  mensaje,
} from "../../testing/dobles";
import { useChat, type CasosChat } from "./useChat";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

async function montar(camara?: Partial<Camara>) {
  const repo = new ConversacionesFalso([
    mensaje("m1", false, "¿Sigue disponible?", "2026-12-12T09:00:00.000Z"),
    mensaje("m2", true, "Sí", "2026-12-12T09:05:00.000Z"),
  ]);
  const conexion = new ConexionChatFalsa();
  const casos: CasosChat = {
    cargar: new CargarConversacion(repo),
    marcarLeida: new MarcarConversacionLeida(repo),
    enviarTexto: new EnviarMensajeTexto(conexion),
    enviarFoto: new EnviarMensajeFoto(conexion),
    conexion,
    camara: {
      puedeTomarFoto: true,
      tomarFoto: async () => ok(null),
      elegirImagen: async () => ok(null),
      ...camara,
    },
  };
  let ultimo!: ReturnType<typeof useChat>;
  function Sonda() {
    ultimo = useChat("c1", casos);
    return null;
  }
  let r!: ReturnType<typeof create>;
  await act(async () => {
    r = create(<Sonda />);
  });
  return {
    repo,
    conexion,
    hook: () => ultimo,
    desmontar: () => act(() => r.unmount()),
  };
}

describe("useChat", () => {
  it("carga el anuncio y el historial, y marca la conversación como leída", async () => {
    const { hook, repo, desmontar } = await montar();
    expect(hook().cargando).toBe(false);
    expect(hook().conversacion?.anuncio.titulo).toContain("Charizard");
    expect(hook().mensajes).toHaveLength(2);
    expect(repo.leidas).toEqual(["c1"]);
    desmontar();
  });

  it("los mensajes nuevos aparecen sin recargar, solo los de esta conversación", async () => {
    const { hook, conexion, repo, desmontar } = await montar();
    await act(async () => {
      conexion.llega(
        mensaje("m3", false, "Le hago el envío", "2026-12-12T09:10:00.000Z"),
      );
      conexion.llega(
        mensaje("x", false, "otra", "2026-12-12T09:11:00.000Z", "c2"),
      );
    });
    expect(hook().mensajes.map((m) => m.id)).toEqual(["m1", "m2", "m3"]);
    expect(repo.leidas).toEqual(["c1", "c1"]);
    desmontar();
  });

  it("refleja la caída y la reconexión, y no envía mientras está caída", async () => {
    const { hook, conexion, desmontar } = await montar();
    expect(hook().estadoConexion).toBe("conectada");
    await act(async () => conexion.cambiarEstado("reconectando"));
    expect(hook().estadoConexion).toBe("reconectando");
    let enviado = true;
    await act(async () => {
      enviado = await hook().enviar("hola");
    });
    expect(enviado).toBe(false);
    expect(hook().errorEnvio).toContain("Sin conexión");
    await act(async () => conexion.cambiarEstado("conectada"));
    expect(hook().estadoConexion).toBe("conectada");
    desmontar();
  });

  it("envía el texto recortado y no lo repite si el servidor también lo emite", async () => {
    const { hook, conexion, desmontar } = await montar();
    await act(async () => {
      expect(await hook().enviar("  Me interesa  ")).toBe(true);
    });
    expect(conexion.enviados).toEqual(["Me interesa"]);
    await act(async () => {
      conexion.llega(
        mensaje("n1", true, "Me interesa", "2026-12-12T11:00:00.000Z"),
      );
    });
    expect(
      hook().mensajes.filter((m) => m.texto === "Me interesa"),
    ).toHaveLength(1);
    desmontar();
  });

  it("no envía un mensaje vacío", async () => {
    const { hook, desmontar } = await montar();
    await act(async () => {
      expect(await hook().enviar("   ")).toBe(false);
    });
    expect(hook().errorEnvio).toBe("Escriba un mensaje.");
    desmontar();
  });

  it("envía la foto de la galería, rechaza formatos no permitidos y avisa si falta el permiso", async () => {
    const foto = {
      uri: "file:///f.jpg",
      nombre: "f.jpg",
      mimeType: "image/jpeg",
      tamanoBytes: 10,
    };
    let siguiente = foto;
    const { hook, desmontar } = await montar({
      elegirImagen: async () => ok(siguiente),
      tomarFoto: async () => ({
        ok: false as const,
        error: "sin-permiso" as const,
      }),
    });
    await act(async () => hook().adjuntarFoto("galeria"));
    expect(hook().mensajes.at(-1)?.fotoUrl).toBe("file:///f.jpg");

    siguiente = { ...foto, mimeType: "image/gif" };
    await act(async () => hook().adjuntarFoto("galeria"));
    expect(hook().errorEnvio).toContain("Formato no permitido");

    await act(async () => hook().adjuntarFoto("camara"));
    expect(hook().errorEnvio).toContain("cámara");
    desmontar();
  });
});
