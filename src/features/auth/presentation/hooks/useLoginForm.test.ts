import React from "react";
import { act, create, ReactTestRenderer } from "react-test-renderer";
import { useLoginForm } from "./useLoginForm";
import { IniciarSesion } from "../../application/IniciarSesion";
import type { AuthRepository } from "../../domain/repositories/AuthRepository";
import type {
  CredencialesLogin,
  TokensAuth,
} from "../../domain/entities/CredencialesLogin";
import type { LoginFallo } from "../../domain/errors/LoginFallo";
import { ok, fail, Result } from "../../../../core/result/Result";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

class MockAuthRepo implements AuthRepository {
  resultado: Result<TokensAuth, LoginFallo> = ok({
    accessToken: "at_test",
    accessTokenExpiraEn: "2026-11-23T20:35:00Z",
    refreshToken: "rt_test",
    tokenType: "Bearer",
  });

  async login(_credenciales: CredencialesLogin) {
    return this.resultado;
  }
  async refresh(_rt: string) {
    return ok({
      accessToken: "at_new",
      accessTokenExpiraEn: "2026-11-23T20:35:00Z",
      refreshToken: "rt_new",
      tokenType: "Bearer",
    });
  }
  async logout(_rt: string) {
    return ok(undefined);
  }
}

function montar(repo: MockAuthRepo) {
  const alExito = jest.fn();
  let actual!: ReturnType<typeof useLoginForm>;
  const useCase = new IniciarSesion(repo);
  let renderer!: ReactTestRenderer;

  const ComponentePrueba = () => {
    actual = useLoginForm(useCase, alExito);
    return null;
  };

  act(() => {
    renderer = create(React.createElement(ComponentePrueba));
  });

  return {
    form: () => actual,
    alExito,
    desmontar: () => {
      act(() => {
        renderer.unmount();
      });
    },
  };
}

describe("useLoginForm", () => {
  let repo: MockAuthRepo;

  beforeEach(() => {
    repo = new MockAuthRepo();
  });

  it("valida campos vacíos en el cliente antes de llamar al repositorio", async () => {
    const { form, alExito } = montar(repo);

    await act(async () => {
      await form().enviar();
    });

    expect(form().errores.usuarioCorreo).toBe(
      "Debe ingresar su usuario o correo electrónico.",
    );
    expect(form().errores.contrasena).toBe("La contraseña es obligatoria.");
    expect(alExito).not.toHaveBeenCalled();
  });

  it("al recibir 401 muestra 'Usuario o contraseña incorrectos'", async () => {
    repo.resultado = fail({
      tipo: "credencialesInvalidas",
      mensaje: "Usuario o contraseña incorrectos",
    });

    const { form, alExito } = montar(repo);

    act(() => {
      form().cambiar("usuarioCorreo", "Usuario1");
      form().cambiar("contrasena", "PasswordIncorrecta");
    });

    await act(async () => {
      await form().enviar();
    });

    expect(form().errorGeneral).toBe("Usuario o contraseña incorrectos");
    expect(alExito).not.toHaveBeenCalled();
  });

  it("al recibir 429 inicia cuenta regresiva", async () => {
    repo.resultado = fail({
      tipo: "bloqueado",
      segundosRestantes: 60,
      mensaje: "Cuenta bloqueada temporalmente.",
    });

    const { form, desmontar } = montar(repo);

    act(() => {
      form().cambiar("usuarioCorreo", "Usuario1");
      form().cambiar("contrasena", "Clave");
    });

    await act(async () => {
      await form().enviar();
    });

    expect(form().segundosRestantes).toBe(60);
    expect(form().errorGeneral).toBe("Cuenta bloqueada temporalmente.");
    desmontar();
  });

  it("al iniciar sesión correctamente llama a onExito", async () => {
    const { form, alExito } = montar(repo);

    act(() => {
      form().cambiar("usuarioCorreo", "PokeMaster99");
      form().cambiar("contrasena", "Password123");
    });

    await act(async () => {
      await form().enviar();
    });

    expect(alExito).toHaveBeenCalledWith({
      accessToken: "at_test",
      accessTokenExpiraEn: "2026-11-23T20:35:00Z",
      refreshToken: "rt_test",
      tokenType: "Bearer",
    });
  });
});
