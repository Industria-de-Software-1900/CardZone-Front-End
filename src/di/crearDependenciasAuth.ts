import { API_BASE_URL } from '../core/config/env';
import { FetchHttpClient } from '../core/http/FetchHttpClient';
import type { HttpClient } from '../core/http/HttpClient';
import { ListarCiudades } from '../features/auth/application/ListarCiudades';
import { RegistrarCuenta } from '../features/auth/application/RegistrarCuenta';
import { HttpCiudadRepository } from '../features/auth/infrastructure/HttpCiudadRepository';
import { HttpCuentaRepository } from '../features/auth/infrastructure/HttpCuentaRepository';
import type { DependenciasAuth } from '../features/auth/presentation/DependenciasAuth';

/**
 * Raíz de composición: el único lugar donde se eligen las implementaciones concretas.
 * Para pruebas o un entorno distinto, se pasa otro HttpClient.
 */
export function crearDependenciasAuth(
  http: HttpClient = new FetchHttpClient(API_BASE_URL),
): DependenciasAuth {
  return {
    registrarCuenta: new RegistrarCuenta(new HttpCuentaRepository(http)),
    listarCiudades: new ListarCiudades(new HttpCiudadRepository(http)),
  };
}
