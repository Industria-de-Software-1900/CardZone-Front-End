import { HttpClient, NetworkError } from "../../../core/http/HttpClient";
import { fail, ok, Result } from "../../../core/result/Result";
import type {
  CredencialesLogin,
  TokensAuth,
} from "../domain/entities/CredencialesLogin";
import type { LoginFallo } from "../domain/errors/LoginFallo";
import type { AuthRepository } from "../domain/repositories/AuthRepository";
import type {
  LoginRequestDto,
  LoginResponseDto,
  ProblemDetailsDto,
  RefreshRequestDto,
  RefreshResponseDto,
} from "./dto/AuthDto";

const RUTA_LOGIN = "/api/v1/auth/login";
const RUTA_REFRESH = "/api/v1/auth/refresh";
const RUTA_LOGOUT = "/api/v1/auth/logout";

export class HttpAuthRepository implements AuthRepository {
  constructor(private readonly http: HttpClient) {}

  async login(
    credenciales: CredencialesLogin,
  ): Promise<Result<TokensAuth, LoginFallo>> {
    try {
      const body: LoginRequestDto = {
        usuarioCorreo: credenciales.usuarioCorreo,
        contrasena: credenciales.contrasena,
        dispositivo: credenciales.dispositivo,
      };

      const respuesta = await this.http.send<
        LoginResponseDto | ProblemDetailsDto
      >({
        method: "POST",
        path: RUTA_LOGIN,
        body,
        headers: { "Content-Type": "application/json" },
      });

      const { status, data } = respuesta;

      if (status >= 200 && status < 300) {
        const dto = data as LoginResponseDto;
        if (dto?.accessToken && dto?.refreshToken) {
          return ok({
            accessToken: dto.accessToken,
            accessTokenExpiraEn: dto.accessTokenExpiraEn,
            refreshToken: dto.refreshToken,
            tokenType: dto.tokenType ?? "Bearer",
          });
        }
        return fail({
          tipo: "inesperado",
          mensaje: "Respuesta de sesión incompleta.",
        });
      }

      const problem = (data as ProblemDetailsDto) ?? {};

      // 400 Bad Request / ValidationProblemDetails
      if (status === 400 || status === 422) {
        const errores = this.extraerErroresValidacion(problem);
        return fail({
          tipo: "validacion",
          errores,
        });
      }

      // 401 Unauthorized -> Siempre "Usuario o contraseña incorrectos"
      if (status === 401) {
        return fail({
          tipo: "credencialesInvalidas",
          mensaje: "Usuario o contraseña incorrectos",
        });
      }

      // 429 Too Many Requests -> Cuenta bloqueada temporalmente
      if (status === 429) {
        const segundos =
          typeof problem.segundosRestantes === "number"
            ? problem.segundosRestantes
            : this.extraerSegundosDeTexto(problem.detail);

        const mensaje =
          problem.detail ??
          (segundos
            ? `Cuenta bloqueada temporalmente. Intente de nuevo en ${Math.ceil(
                segundos / 60,
              )} minuto(s).`
            : "Demasiados intentos fallidos. Intente de nuevo más tarde.");

        return fail({
          tipo: "bloqueado",
          segundosRestantes: segundos,
          mensaje,
        });
      }

      if (status >= 500) {
        return fail({
          tipo: "servidor",
          mensaje: "Error interno del servidor. Intente más tarde.",
        });
      }

      return fail({
        tipo: "inesperado",
        mensaje:
          problem.detail ?? "Ocurrió un error inesperado al iniciar sesión.",
      });
    } catch (error) {
      if (error instanceof NetworkError) {
        return fail({
          tipo: "red",
          mensaje: "No hay conexión. Revise su internet e inténtelo de nuevo.",
        });
      }
      return fail({
        tipo: "inesperado",
        mensaje: "Error de comunicación con el servicio.",
      });
    }
  }

  async refresh(refreshToken: string): Promise<Result<TokensAuth, void>> {
    try {
      const body: RefreshRequestDto = { refreshToken };
      const respuesta = await this.http.send<RefreshResponseDto>({
        method: "POST",
        path: RUTA_REFRESH,
        body,
        headers: { "Content-Type": "application/json" },
      });

      if (
        respuesta.status >= 200 &&
        respuesta.status < 300 &&
        respuesta.data?.accessToken
      ) {
        const dto = respuesta.data;
        return ok({
          accessToken: dto.accessToken,
          accessTokenExpiraEn: dto.accessTokenExpiraEn,
          refreshToken: dto.refreshToken,
          tokenType: dto.tokenType ?? "Bearer",
        });
      }

      return fail(undefined);
    } catch {
      return fail(undefined);
    }
  }

  async logout(refreshToken: string): Promise<Result<void, void>> {
    try {
      await this.http.send({
        method: "POST",
        path: RUTA_LOGOUT,
        body: { refreshToken },
        headers: { "Content-Type": "application/json" },
      });
      return ok(undefined);
    } catch {
      return ok(undefined); // Para resiliencia, el logout local siempre procede
    }
  }

  private extraerErroresValidacion(
    problem: ProblemDetailsDto,
  ): Record<string, string> {
    const resultado: Record<string, string> = {};
    if (!problem.errors || typeof problem.errors !== "object") return resultado;

    for (const [clave, val] of Object.entries(problem.errors)) {
      const claveNormalizada = clave.toLowerCase().replace(/[^a-z]/g, "");
      const mensaje = Array.isArray(val) ? val[0] : String(val);

      if (
        claveNormalizada.includes("usuario") ||
        claveNormalizada.includes("correo")
      ) {
        resultado.usuarioCorreo = mensaje;
      } else if (
        claveNormalizada.includes("contrase") ||
        claveNormalizada.includes("pass")
      ) {
        resultado.contrasena = mensaje;
      } else {
        resultado[clave] = mensaje;
      }
    }

    return resultado;
  }

  private extraerSegundosDeTexto(texto?: string): number | undefined {
    if (!texto) return undefined;
    const matchMinutos = texto.match(/(\d+)\s*minuto/i);
    if (matchMinutos) {
      return parseInt(matchMinutos[1], 10) * 60;
    }
    const matchSegundos = texto.match(/(\d+)\s*segundo/i);
    if (matchSegundos) {
      return parseInt(matchSegundos[1], 10);
    }
    return undefined;
  }
}
