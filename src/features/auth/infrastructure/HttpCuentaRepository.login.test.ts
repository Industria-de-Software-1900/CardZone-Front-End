import type {
  HttpClient,
  HttpRequest,
  HttpResponse,
} from "../../../core/http/HttpClient";
import { HttpCuentaRepository } from "./HttpCuentaRepository";

class HttpFalso implements HttpClient {
  ultimaRequest?: HttpRequest;
  constructor(private readonly respuesta: HttpResponse) {}

  async send<T = unknown>(request: HttpRequest): Promise<HttpResponse<T>> {
    this.ultimaRequest = request;
    return this.respuesta as HttpResponse<T>;
  }
}

describe("HttpCuentaRepository.iniciarSesion", () => {
  it("retorna token y refreshToken cuando el servidor responde 200", async () => {
    const http = new HttpFalso({
      status: 200,
      data: {
        token: "jwt-access",
        refreshToken: "jwt-refresh",
        usuario: "Misty",
      },
    });
    const repo = new HttpCuentaRepository(http);

    const resultado = await repo.iniciarSesion({
      identificador: "misty@cardzone.hn",
      contrasena: "Password123",
    });

    expect(resultado.ok).toBe(true);
    if (resultado.ok) {
      expect(resultado.value).toEqual({
        token: "jwt-access",
        refreshToken: "jwt-refresh",
        usuario: "Misty",
        correo: undefined,
      });
    }
  });

  it("traduce 401 a credencialesInvalidas", async () => {
    const repo = new HttpCuentaRepository(
      new HttpFalso({ status: 401, data: {} }),
    );
    const resultado = await repo.iniciarSesion({
      identificador: "misty@cardzone.hn",
      contrasena: "incorrecta",
    });

    expect(resultado).toEqual({
      ok: false,
      error: { tipo: "credencialesInvalidas" },
    });
  });

  it("extrae el tiempo de espera cuando la cuenta está bloqueada (423 / Retry-After)", async () => {
    const repo = new HttpCuentaRepository(
      new HttpFalso({
        status: 423,
        data: {},
        headers: { "retry-after": "900" },
      }),
    );

    const resultado = await repo.iniciarSesion({
      identificador: "misty@cardzone.hn",
      contrasena: "Password123",
    });

    expect(resultado.ok).toBe(false);
    if (!resultado.ok && resultado.error.tipo === "cuentaBloqueada") {
      expect(resultado.error.tiempoEspera).toBe("15 minutos");
    }
  });
});
