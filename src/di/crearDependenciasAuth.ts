import { API_BASE_URL } from "../core/config/env";
import { FetchHttpClient } from "../core/http/FetchHttpClient";
import { AuthenticatedHttpClient } from "../core/http/AuthenticatedHttpClient";
import type { HttpClient } from "../core/http/HttpClient";
import type { TokenStorage } from "../core/storage/TokenStorage";
import { SecureTokenStorage } from "../core/storage/SecureTokenStorage";
import { ListarCiudades } from "../features/auth/application/ListarCiudades";
import { RegistrarCuenta } from "../features/auth/application/RegistrarCuenta";
import { IniciarSesion } from "../features/auth/application/IniciarSesion";
import { CerrarSesion } from "../features/auth/application/CerrarSesion";
import { RenovarSesion } from "../features/auth/application/RenovarSesion";
import { HttpCiudadRepository } from "../features/auth/infrastructure/HttpCiudadRepository";
import { HttpCuentaRepository } from "../features/auth/infrastructure/HttpCuentaRepository";
import { HttpAuthRepository } from "../features/auth/infrastructure/HttpAuthRepository";
import type { DependenciasAuth } from "../features/auth/presentation/DependenciasAuth";

/**
 * Raíz de composición (IoC / Composition Root): el único lugar donde se
 * eligen las implementaciones concretas y se orquesta la inyección de dependencias.
 */
export function crearDependenciasAuth(
  tokenStorage: TokenStorage = new SecureTokenStorage(),
  baseHttp: HttpClient = new FetchHttpClient(API_BASE_URL),
  onSessionExpired?: () => void,
  onTokenRefreshed?: (newToken: string) => void,
): DependenciasAuth {
  const authRepo = new HttpAuthRepository(baseHttp);

  const cerrarSesionUseCase = new CerrarSesion(authRepo, tokenStorage);
  const renovarSesionUseCase = new RenovarSesion(authRepo, tokenStorage);
  const iniciarSesionUseCase = new IniciarSesion(authRepo);

  const authenticatedHttp = new AuthenticatedHttpClient({
    innerClient: baseHttp,
    tokenStorage,
    onSessionExpired,
    onTokenRefreshed,
  });

  return {
    registrarCuenta: new RegistrarCuenta(
      new HttpCuentaRepository(authenticatedHttp),
    ),
    listarCiudades: new ListarCiudades(
      new HttpCiudadRepository(authenticatedHttp),
    ),
    iniciarSesion: iniciarSesionUseCase,
    cerrarSesion: cerrarSesionUseCase,
    renovarSesion: renovarSesionUseCase,
    tokenStorage,
    http: authenticatedHttp,
  };
}
