import React from "react";
import { act, create } from "react-test-renderer";
import { fail, ok } from "../../../../core/result/Result";
import type { Camara } from "../../../publicar/application/Camara";
import {
  ActualizarPerfil,
  CambiarFotoPerfil,
  ConfirmarCodigoVerificacion,
  ConsultarEstadoVerificacion,
  EnviarCodigoVerificacion,
  ObtenerPerfil,
  RestablecerContrasena,
  SolicitarRecuperacion,
} from "../../application/CasosCuenta";
import {
  MENSAJE_CORREO_NO_DISPONIBLE,
  type EstadoContacto,
  type PerfilPublico,
} from "../../domain/Cuenta";
import type { CuentaRepository } from "../../domain/CuentaRepository";
import type { DependenciasCuenta } from "../DependenciasCuenta";
import { useMiPerfil } from "./usePerfil";
import {
  useRecuperarCuenta,
  useRestablecerContrasena,
} from "./useRecuperacion";
import { useVerificarContacto } from "./useVerificarContacto";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const ESTADO: EstadoContacto = {
  correo: "j***@mail.com",
  correoVerificado: false,
  telefono: "****-1234",
  telefonoVerificado: false,
  puedePublicarYComprar: false,
};

const PERFIL: PerfilPublico = {
  id: "u1",
  nombreUsuario: "ana_92",
  fotoUrl: null,
  ciudad: "Tegucigalpa",
  descripcion: "",
  plan: "Gratuito",
  fechaRegistro: null,
  calificacion: null,
  calificacionComprador: null,
  ventasCompletadas: 0,
  anuncios: [
    { id: "p1", titulo: "X", precio: 1, condicion: "NM", fotoUrl: null },
  ],
};

function crearDeps(cambios: Partial<CuentaRepository> = {}, camara?: Camara) {
  const llamadas: string[] = [];
  const repo: CuentaRepository = {
    estadoVerificacion: async () => ok(ESTADO),
    enviarCodigo: async (canal) => {
      llamadas.push(`enviar:${canal}`);
      return ok({ canal, destino: "j***@mail.com", reintentoEnSegundos: 60 });
    },
    confirmarCodigo: async (canal) => {
      llamadas.push(`confirmar:${canal}`);
      return ok({
        correoVerificado: true,
        telefonoVerificado: canal === "telefono",
        puedePublicarYComprar: canal === "telefono",
      });
    },
    solicitarRecuperacion: async () => ok(undefined),
    restablecerContrasena: async () => ok(undefined),
    obtenerPerfil: async () => ok(PERFIL),
    actualizarPerfil: async (d) => ok({ ...PERFIL, ...d, anuncios: [] }),
    subirFoto: async () => ok("https://x/yo.jpg"),
    ...cambios,
  };
  const deps: DependenciasCuenta = {
    consultarEstado: new ConsultarEstadoVerificacion(repo),
    enviarCodigo: new EnviarCodigoVerificacion(repo),
    confirmarCodigo: new ConfirmarCodigoVerificacion(repo),
    solicitarRecuperacion: new SolicitarRecuperacion(repo),
    restablecerContrasena: new RestablecerContrasena(repo),
    obtenerPerfil: new ObtenerPerfil(repo),
    actualizarPerfil: new ActualizarPerfil(repo),
    cambiarFoto: new CambiarFotoPerfil(repo),
    camara: camara ?? {
      puedeTomarFoto: true,
      tomarFoto: async () =>
        ok({
          uri: "f",
          nombre: "f.jpg",
          mimeType: "image/jpeg",
          tamanoBytes: 1,
        }),
      elegirImagen: async () => ok(null),
    },
  };
  return { deps, llamadas };
}

/** Monta un hook y devuelve una referencia a su último valor. */
async function montar<T>(usar: () => T) {
  const ref: { actual: T } = { actual: undefined as T };
  function Sonda() {
    ref.actual = usar();
    return null;
  }
  await act(async () => {
    create(React.createElement(Sonda));
  });
  return ref;
}

describe("useVerificarContacto", () => {
  beforeEach(() =>
    jest.useFakeTimers({ doNotFake: ["nextTick", "setImmediate"] }),
  );
  afterEach(() => jest.useRealTimers());

  it("envía el código del primer canal pendiente y cuenta 60 s para reenviar", async () => {
    const { deps, llamadas } = crearDeps();
    const v = await montar(() => useVerificarContacto(deps));

    expect(llamadas).toEqual(["enviar:correo"]);
    expect(v.actual.canal).toBe("correo");
    expect(v.actual.codigoEnviado).toBe(true);
    expect(v.actual.segundosReenvio).toBe(60);

    await act(async () => {
      jest.advanceTimersByTime(3000);
    });
    expect(v.actual.segundosReenvio).toBe(57);

    // Mientras cuenta, Reenviar no hace nada.
    await act(() => v.actual.reenviar());
    expect(llamadas).toEqual(["enviar:correo"]);
  });

  it("al confirmar el correo pasa al teléfono y termina al confirmar ambos", async () => {
    const { deps, llamadas } = crearDeps();
    const v = await montar(() => useVerificarContacto(deps));

    await act(() => v.actual.confirmar("123456").then(() => undefined));
    expect(v.actual.canal).toBe("telefono");
    expect(llamadas).toEqual([
      "enviar:correo",
      "confirmar:correo",
      "enviar:telefono",
    ]);

    await act(() => v.actual.confirmar("654321").then(() => undefined));
    expect(v.actual.completo).toBe(true);
  });

  it("código incompleto o incorrecto muestra el motivo", async () => {
    const { deps } = crearDeps({
      confirmarCodigo: async () =>
        fail({
          tipo: "rechazado",
          mensaje: "Código incorrecto. Te quedan 4 intento(s).",
        }),
    });
    const v = await montar(() => useVerificarContacto(deps));

    await act(() => v.actual.confirmar("12").then(() => undefined));
    expect(v.actual.errorCodigo).toBe("Ingresa los 6 dígitos del código.");

    await act(() => v.actual.confirmar("000000").then(() => undefined));
    expect(v.actual.errorCodigo).toBe(
      "Código incorrecto. Te quedan 4 intento(s).",
    );
  });

  it("sin teléfono registrado lo pide antes de enviar el SMS", async () => {
    const { deps, llamadas } = crearDeps({
      estadoVerificacion: async () =>
        ok({ ...ESTADO, correoVerificado: true, telefono: null }),
    });
    const v = await montar(() => useVerificarContacto(deps));
    expect(v.actual.pideTelefono).toBe(true);
    expect(llamadas).toEqual([]);

    await act(() => v.actual.reenviar("99991234"));
    expect(llamadas).toEqual(["enviar:telefono"]);
    expect(v.actual.pideTelefono).toBe(false);
  });

  it("429 al enviar arranca la espera que indica el servidor", async () => {
    const { deps } = crearDeps({
      enviarCodigo: async () =>
        fail({
          tipo: "espera",
          mensaje: "Debes esperar 30 segundos.",
          segundos: 30,
        }),
    });
    const v = await montar(() => useVerificarContacto(deps));
    expect(v.actual.avisoEnvio).toBe("Debes esperar 30 segundos.");
    expect(v.actual.segundosReenvio).toBe(30);
  });

  it("si el servidor no puede enviar el correo, lo dice con claridad", async () => {
    const { deps } = crearDeps({
      enviarCodigo: async () => fail({ tipo: "servidor" }),
    });
    const v = await montar(() => useVerificarContacto(deps));
    expect(v.actual.avisoEnvio).toBe(MENSAJE_CORREO_NO_DISPONIBLE);
    expect(v.actual.codigoEnviado).toBe(false);
  });
});

describe("recuperar y restablecer", () => {
  it("valida el correo y marca enviado", async () => {
    const { deps } = crearDeps();
    const r = await montar(() => useRecuperarCuenta(deps));
    await act(async () => r.actual.cambiarCorreo("malo"));
    await act(() => r.actual.enviar());
    expect(r.actual.error).toBe("Ingresa un correo válido");

    await act(async () => r.actual.cambiarCorreo("ana@mail.com"));
    await act(() => r.actual.enviar());
    expect(r.actual.enviado).toBe(true);
  });

  it("sin servidor de correo muestra que no se pudo enviar y no marca enviado", async () => {
    const { deps } = crearDeps({
      solicitarRecuperacion: async () => fail({ tipo: "servidor" }),
    });
    const r = await montar(() => useRecuperarCuenta(deps));
    await act(async () => r.actual.cambiarCorreo("ana@mail.com"));
    await act(() => r.actual.enviar());
    expect(r.actual.enviado).toBe(false);
    expect(r.actual.error).toBe(MENSAJE_CORREO_NO_DISPONIBLE);
  });

  it("sin token muestra el enlace inválido; token vencido también", async () => {
    const { deps } = crearDeps({
      restablecerContrasena: async () =>
        fail({ tipo: "enlace-invalido", mensaje: "El enlace venció." }),
    });
    const sinToken = await montar(() =>
      useRestablecerContrasena(deps, "a@b.com", "", jest.fn()),
    );
    expect(sinToken.actual.enlaceInvalido).toBe(true);

    const listo = jest.fn();
    const r = await montar(() =>
      useRestablecerContrasena(deps, "a@b.com", "tok", listo),
    );
    await act(async () => {
      r.actual.setContrasena("Clave1234");
      r.actual.setConfirmacion("Clave1234");
    });
    await act(() => r.actual.enviar());
    expect(r.actual.enlaceInvalido).toBe(true);
    expect(r.actual.error).toBe("El enlace venció.");
    expect(listo).not.toHaveBeenCalled();
  });

  it("al restablecer bien llama a onListo (va a Iniciar sesión)", async () => {
    const { deps } = crearDeps();
    const listo = jest.fn();
    const r = await montar(() =>
      useRestablecerContrasena(deps, "a@b.com", "tok", listo),
    );
    await act(async () => {
      r.actual.setContrasena("Clave1234");
      r.actual.setConfirmacion("otra");
    });
    await act(() => r.actual.enviar());
    expect(r.actual.errores.confirmacion).toBe("Las contraseñas no coinciden");

    await act(async () => r.actual.setConfirmacion("Clave1234"));
    await act(() => r.actual.enviar());
    expect(listo).toHaveBeenCalled();
  });
});

describe("useMiPerfil", () => {
  it("edita con validación y conserva los anuncios", async () => {
    const { deps } = crearDeps();
    const m = await montar(() => useMiPerfil(deps, "u1"));
    expect(m.actual.perfil?.nombreUsuario).toBe("ana_92");

    await act(async () => m.actual.editar());
    await act(async () => m.actual.cambiar("nombreUsuario", "a"));
    await act(() => m.actual.guardar());
    expect(m.actual.errores.nombreUsuario).toBeDefined();

    await act(async () => m.actual.cambiar("nombreUsuario", "ana_nueva"));
    await act(() => m.actual.guardar());
    expect(m.actual.editando).toBe(false);
    expect(m.actual.perfil?.nombreUsuario).toBe("ana_nueva");
    expect(m.actual.perfil?.anuncios).toHaveLength(1);
  });

  it("cambia la foto con la cámara; cancelar no sube nada", async () => {
    const subir = jest.fn(async () => ok("https://x/yo.jpg"));
    const { deps } = crearDeps({ subirFoto: subir });
    const m = await montar(() => useMiPerfil(deps, "u1"));

    await act(() => m.actual.cambiarFoto("galeria"));
    expect(subir).not.toHaveBeenCalled();

    await act(() => m.actual.cambiarFoto("camara"));
    expect(subir).toHaveBeenCalled();
    expect(m.actual.perfil?.fotoUrl).toBe("https://x/yo.jpg");
  });

  it("sin usuario es sesión expirada", async () => {
    const { deps } = crearDeps();
    const m = await montar(() => useMiPerfil(deps, null));
    expect(m.actual.perfil).toBeNull();
    expect(m.actual.mensajeError).toBe(
      "Tu sesión expiró. Inicia sesión de nuevo.",
    );
  });
});
