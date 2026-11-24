import { API_BASE_URL } from "../core/config/env";
import { FetchHttpClient } from "../core/http/FetchHttpClient";
import type { HttpClient } from "../core/http/HttpClient";
import { CerrarSesion } from "../features/auth/application/CerrarSesion";
import { IniciarSesion } from "../features/auth/application/IniciarSesion";
import { ListarCiudades } from "../features/auth/application/ListarCiudades";
import { ObtenerSesion } from "../features/auth/application/ObtenerSesion";
import { RegistrarCuenta } from "../features/auth/application/RegistrarCuenta";
import { HttpCiudadRepository } from "../features/auth/infrastructure/HttpCiudadRepository";
import { HttpCuentaRepository } from "../features/auth/infrastructure/HttpCuentaRepository";
import { MultiplataformaSesionStorage } from "../features/auth/infrastructure/MultiplataformaSesionStorage";
import type { DependenciasAuth } from "../features/auth/presentation/DependenciasAuth";

export function crearDependenciasAuth(http?: HttpClient): DependenciasAuth {
  const sesionStorage = new MultiplataformaSesionStorage();
  const clienteHttp =
    http ?? new FetchHttpClient(API_BASE_URL, 15000, undefined, sesionStorage);
  const cuentaRepository = new HttpCuentaRepository(clienteHttp);

  return {
    registrarCuenta: new RegistrarCuenta(cuentaRepository),
    iniciarSesion: new IniciarSesion(cuentaRepository, sesionStorage),
    cerrarSesion: new CerrarSesion(sesionStorage),
    obtenerSesion: new ObtenerSesion(sesionStorage),
    listarCiudades: new ListarCiudades(new HttpCiudadRepository(clienteHttp)),
  };
}
