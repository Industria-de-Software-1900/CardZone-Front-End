import React from "react";
import { act, create } from "react-test-renderer";
import { ok, type Result } from "../../../../core/result/Result";
import { RegistrarCuenta } from "../../application/RegistrarCuenta";
import type { SesionAutenticada } from "../../domain/entities/Login";
import type { CuentaCreada, NuevaCuenta } from "../../domain/entities/Registro";
import type { LoginFallo } from "../../domain/errors/LoginFallo";
import type { RegistroFallo } from "../../domain/errors/RegistroFallo";
import type { CuentaRepository } from "../../domain/repositories/CuentaRepository";
import { useRegistroForm } from "./useRegistroForm";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

type Respuesta = Result<CuentaCreada, RegistroFallo>;

class RepoFalso implements CuentaRepository {
  llamadas: NuevaCuenta[] = [];
  private pendiente?: (r: Respuesta) => void;
  constructor(
    private modo: "inmediato" | "manual" = "inmediato",
    private respuesta: Respuesta = ok({ id: "g-1" }),
  ) {}
  registrar(cuenta: NuevaCuenta): Promise<Respuesta> {
    this.llamadas.push(cuenta);
    if (this.modo === "inmediato") return Promise.resolve(this.respuesta);
    return new Promise((resolve) => (this.pendiente = resolve));
  }
  iniciarSesion(): Promise<Result<SesionAutenticada, LoginFallo>> {
    return Promise.resolve(ok({ token: "token-prueba" }));
  }
  resolver(r: Respuesta = this.respuesta) {
    this.pendiente?.(r);
  }
}

const ciudad = { id: "c1", nombre: "La Ceiba", departamento: "Atlántida" };

function montar(repo: RepoFalso) {
  const alExito = jest.fn();
  let actual!: ReturnType<typeof useRegistroForm>;
  const Arnes = () => {
    actual = useRegistroForm(new RegistrarCuenta(repo), alExito);
    return null;
  };
  act(() => {
    create(React.createElement(Arnes));
  });
  return { form: () => actual, alExito };
}

const llenar = (form: () => ReturnType<typeof useRegistroForm>) =>
  act(() => {
    form().cambiar("usuario", "Carlos_99");
    form().cambiar("correo", "carlos@mail.com");
    form().cambiar("telefono", "99991234");
    form().cambiar("ciudad", ciudad);
    form().cambiar("contrasena", "Clave1234");
    form().cambiar("confirmarContrasena", "Clave1234");
  });

describe("useRegistroForm", () => {
  it("no muestra errores hasta que el campo se toca, y luego sí (validación en línea)", () => {
    const { form } = montar(new RepoFalso());
    act(() => form().cambiar("correo", "mal"));
    expect(form().errores.correo).toBeUndefined();

    act(() => form().alSalir("correo"));
    expect(form().errores.correo).toBe(
      "Ingrese un correo válido, por ejemplo nombre@correo.com",
    );

    act(() => form().cambiar("correo", "bien@mail.com"));
    expect(form().errores.correo).toBeUndefined();
  });

  it("al enviar vacío muestra todos los errores y no llama a la API", async () => {
    const repo = new RepoFalso();
    const { form } = montar(repo);
    await act(async () => form().enviar());

    expect(Object.keys(form().errores).sort()).toEqual(
      [
        "ciudad",
        "confirmarContrasena",
        "contrasena",
        "correo",
        "telefono",
        "usuario",
      ].sort(),
    );
    expect(repo.llamadas).toHaveLength(0);
    expect(form().enviando).toBe(false);
  });

  it("mientras envía queda en estado de carga y un segundo toque no envía otra vez", async () => {
    const repo = new RepoFalso("manual");
    const { form, alExito } = montar(repo);
    llenar(form);

    let primero!: Promise<void>;
    act(() => {
      primero = form().enviar();
    });
    expect(form().enviando).toBe(true);

    await act(async () => form().enviar()); // segundo toque
    expect(repo.llamadas).toHaveLength(1);

    await act(async () => {
      repo.resolver();
      await primero;
    });
    expect(form().enviando).toBe(false);
    expect(alExito).toHaveBeenCalledTimes(1);
  });

  it("un 409 se muestra bajo el campo repetido y desaparece al corregirlo", async () => {
    const repo = new RepoFalso("inmediato", {
      ok: false,
      error: {
        tipo: "conflicto",
        errores: { correo: "Este correo ya está registrado" },
      },
    });
    const { form, alExito } = montar(repo);
    llenar(form);
    await act(async () => form().enviar());

    expect(form().errores.correo).toBe("Este correo ya está registrado");
    expect(form().errorGeneral).toBeUndefined();
    expect(alExito).not.toHaveBeenCalled();

    act(() => form().cambiar("correo", "otro@mail.com"));
    expect(form().errores.correo).toBeUndefined();
  });

  it("un 409 sin campo identificable muestra un mensaje general", async () => {
    const repo = new RepoFalso("inmediato", {
      ok: false,
      error: { tipo: "conflicto", errores: {} },
    });
    const { form } = montar(repo);
    llenar(form);
    await act(async () => form().enviar());
    expect(form().errorGeneral).toBe("Ya existe una cuenta con esos datos.");
  });

  it.each([
    ["red", "No hay conexión. Revise su internet e inténtelo de nuevo."],
    [
      "servidor",
      "Tuvimos un problema en el servidor. Inténtelo de nuevo en unos minutos.",
    ],
    [
      "limite",
      "Demasiados intentos. Espere unos minutos e inténtelo de nuevo.",
    ],
  ] as const)(
    "fallo %s -> mensaje general y el formulario se puede reintentar",
    async (tipo, mensaje) => {
      const repo = new RepoFalso("inmediato", { ok: false, error: { tipo } });
      const { form } = montar(repo);
      llenar(form);
      await act(async () => form().enviar());

      expect(form().errorGeneral).toBe(mensaje);
      expect(form().enviando).toBe(false);
      expect(form().datos.usuario).toBe("Carlos_99"); // no se pierde lo escrito
    },
  );

  it("registro correcto -> llama a onExito", async () => {
    const repo = new RepoFalso();
    const { form, alExito } = montar(repo);
    llenar(form);
    await act(async () => form().enviar());

    expect(repo.llamadas[0]).toMatchObject({
      telefono: "+50499991234",
      ciudad,
    });
    expect(alExito).toHaveBeenCalledTimes(1);
  });
});
