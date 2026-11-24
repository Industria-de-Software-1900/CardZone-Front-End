import React from "react";
import { act, create } from "react-test-renderer";
import { fail, ok, type Result } from "../../../../core/result/Result";
import { CerrarSesion } from "../../application/CerrarSesion";
import { IniciarSesion } from "../../application/IniciarSesion";
import type {
  CredencialesLogin,
  SesionAutenticada,
} from "../../domain/entities/Login";
import type { CuentaCreada, NuevaCuenta } from "../../domain/entities/Registro";
import type { LoginFallo } from "../../domain/errors/LoginFallo";
import type { RegistroFallo } from "../../domain/errors/RegistroFallo";
import type { CuentaRepository } from "../../domain/repositories/CuentaRepository";
import type { SesionStorageRepository } from "../../domain/repositories/SesionStorageRepository";
import { useLoginForm } from "./useLoginForm";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

class MemoriaStorageFalsa implements SesionStorageRepository {
  sesion: SesionAutenticada | null = null;
  async guardar(sesion: SesionAutenticada) {
    this.sesion = sesion;
  }
  async obtener() {
    return this.sesion;
  }
  async limpiar() {
    this.sesion = null;
  }
}

class CuentaRepoFalso implements CuentaRepository {
  constructor(
    private readonly respuestaLogin: Result<SesionAutenticada, LoginFallo> = ok(
      {
        token: "jwt-123",
        refreshToken: "ref-123",
      },
    ),
  ) {}

  async registrar(
    _cuenta: NuevaCuenta,
  ): Promise<Result<CuentaCreada, RegistroFallo>> {
    return ok({ id: "1" });
  }

  async iniciarSesion(
    _credenciales: CredencialesLogin,
  ): Promise<Result<SesionAutenticada, LoginFallo>> {
    return this.respuestaLogin;
  }
}

function montar(repo: CuentaRepoFalso, storage = new MemoriaStorageFalsa()) {
  const onExito = jest.fn();
  let actual!: ReturnType<typeof useLoginForm>;
  const Arnes = () => {
    actual = useLoginForm(new IniciarSesion(repo, storage), onExito);
    return null;
  };
  act(() => {
    create(React.createElement(Arnes));
  });
  return { form: () => actual, onExito, storage };
}

describe("useLoginForm y cierre de sesión", () => {
  it('muestra "Usuario o contraseña incorrectos" ante error 401', async () => {
    const repo = new CuentaRepoFalso(fail({ tipo: "credencialesInvalidas" }));
    const { form, onExito } = montar(repo);

    act(() => {
      form().cambiar("identificador", "brock@cardzone.hn");
      form().cambiar("contrasena", "mala");
    });
    await act(async () => form().enviar());

    expect(form().errorGeneral).toBe("Usuario o contraseña incorrectos");
    expect(onExito).not.toHaveBeenCalled();
  });

  it("muestra el tiempo de espera cuando la cuenta está bloqueada", async () => {
    const repo = new CuentaRepoFalso(
      fail({ tipo: "cuentaBloqueada", tiempoEspera: "10 minutos" }),
    );
    const { form } = montar(repo);

    act(() => {
      form().cambiar("identificador", "brock@cardzone.hn");
      form().cambiar("contrasena", "Clave1234");
    });
    await act(async () => form().enviar());

    expect(form().errorGeneral).toBe(
      "Cuenta bloqueada temporalmente. Inténtelo de nuevo en 10 minutos.",
    );
  });

  it("guarda los tokens al entrar y CerrarSesion los borra", async () => {
    const storage = new MemoriaStorageFalsa();
    const { form, onExito } = montar(new CuentaRepoFalso(), storage);

    act(() => {
      form().cambiar("identificador", "brock@cardzone.hn");
      form().cambiar("contrasena", "Clave1234");
    });
    await act(async () => form().enviar());

    expect(onExito).toHaveBeenCalledTimes(1);
    expect(storage.sesion?.token).toBe("jwt-123");

    await new CerrarSesion(storage).ejecutar();
    expect(storage.sesion).toBeNull();
  });
});
