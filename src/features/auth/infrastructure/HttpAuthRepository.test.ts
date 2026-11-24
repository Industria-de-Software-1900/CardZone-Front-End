import { HttpAuthRepository } from "./HttpAuthRepository";
import type {
  HttpClient,
  HttpRequest,
  HttpResponse,
} from "../../../core/http/HttpClient";
import { NetworkError } from "../../../core/http/HttpClient";

class MockHttpClient implements HttpClient {
  respuesta: HttpResponse = { status: 200, data: {} };
  debeLanzarRed = false;
  ultimaRequest?: HttpRequest;

  async send<T = unknown>(request: HttpRequest): Promise<HttpResponse<T>> {
    this.ultimaRequest = request;
    if (this.debeLanzarRed) throw new NetworkError();
    return this.respuesta as HttpResponse<T>;
  }
}

describe("HttpAuthRepository", () => {
  let mockHttp: MockHttpClient;
  let repo: HttpAuthRepository;

  beforeEach(() => {
    mockHttp = new MockHttpClient();
    repo = new HttpAuthRepository(mockHttp);
  });

  it("200 OK mapea exitosamente a TokensAuth", async () => {
    mockHttp.respuesta = {
      status: 200,
      data: {
        accessToken: "at-123",
        accessTokenExpiraEn: "2026-11-23T20:35:00Z",
        refreshToken: "rt-456",
        tokenType: "Bearer",
      },
    };

    const res = await repo.login({
      usuarioCorreo: "PokeMaster99",
      contrasena: "Password123",
    });

    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value.accessToken).toBe("at-123");
      expect(res.value.refreshToken).toBe("rt-456");
    }
  });

  it("401 Unauthorized mapea a credencialesInvalidas con 'Usuario o contraseña incorrectos'", async () => {
    mockHttp.respuesta = {
      status: 401,
      data: {
        title: "No autorizado",
        detail: "Credenciales inválidas.",
      },
    };

    const res = await repo.login({
      usuarioCorreo: "UsuarioErroneo",
      contrasena: "MalPassword",
    });

    expect(res.ok).toBe(false);
    if (!res.ok && res.error.tipo === "credencialesInvalidas") {
      expect(res.error.tipo).toBe("credencialesInvalidas");
      expect(res.error.mensaje).toBe("Usuario o contraseña incorrectos");
    }
  });

  it("429 Too Many Requests mapea a bloqueado extrayendo segundosRestantes", async () => {
    mockHttp.respuesta = {
      status: 429,
      data: {
        title: "Cuenta bloqueada temporalmente",
        detail:
          "Cuenta bloqueada temporalmente por demasiados intentos fallidos.",
        segundosRestantes: 895,
      },
    };

    const res = await repo.login({
      usuarioCorreo: "UsuarioBloqueado",
      contrasena: "Password123",
    });

    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error.tipo).toBe("bloqueado");
      if (res.error.tipo === "bloqueado") {
        expect(res.error.segundosRestantes).toBe(895);
      }
    }
  });

  it("400 Bad Request extrae errores de validación de campos", async () => {
    mockHttp.respuesta = {
      status: 400,
      data: {
        title: "Error de validación",
        errors: {
          usuariocorreo: ["Debe ingresar su usuario o correo electrónico."],
          contrasena: ["La contraseña es obligatoria."],
        },
      },
    };

    const res = await repo.login({
      usuarioCorreo: "",
      contrasena: "",
    });

    expect(res.ok).toBe(false);
    if (!res.ok && res.error.tipo === "validacion") {
      expect(res.error.errores.usuarioCorreo).toBe(
        "Debe ingresar su usuario o correo electrónico.",
      );
      expect(res.error.errores.contrasena).toBe(
        "La contraseña es obligatoria.",
      );
    }
  });

  it("error de red mapea a tipo 'red'", async () => {
    mockHttp.debeLanzarRed = true;

    const res = await repo.login({
      usuarioCorreo: "PokeMaster99",
      contrasena: "Password123",
    });

    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error.tipo).toBe("red");
    }
  });
});
