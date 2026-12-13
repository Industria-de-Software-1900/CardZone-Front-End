import { HubConnectionBuilder, LogLevel } from "@microsoft/signalr";
import { API_BASE_URL } from "../core/config/env";
import { parsearClaimsJwt } from "../core/auth/jwtParser";
import type { HttpClient } from "../core/http/HttpClient";
import type { TokenStorage } from "../core/storage/TokenStorage";
import {
  BloquearUsuario,
  DesbloquearUsuario,
  ListarBloqueados,
} from "../features/mensajes/application/CasosBloqueos";
import {
  AbrirConversacionDeAnuncio,
  CargarConversacion,
  EnviarMensajeFoto,
  EnviarMensajeTexto,
  ListarConversaciones,
  MarcarConversacionLeida,
} from "../features/mensajes/application/CasosMensajes";
import { ConexionChatSignalR } from "../features/mensajes/infrastructure/ConexionChatSignalR";
import { HttpBloqueosRepository } from "../features/mensajes/infrastructure/HttpBloqueosRepository";
import { HttpConversacionesRepository } from "../features/mensajes/infrastructure/HttpConversacionesRepository";
import type { DependenciasMensajes } from "../features/mensajes/presentation/DependenciasMensajes";
import type { Camara } from "../features/publicar/application/Camara";

export const RUTA_HUB_CHAT = "/hubs/chat";
/** Esperas (ms) de la reconexión automática; después `ConexionChatSignalR` sigue reintentando. */
const ESPERAS_RECONEXION = [0, 2000, 5000, 10000, 30000];

/** Raíz de composición (IoC) de los mensajes: REST + hub de SignalR del backend. */
export function crearDependenciasMensajes(
  http: HttpClient,
  tokenStorage: TokenStorage,
  camara: Camara,
): DependenciasMensajes {
  const obtenerMiId = async () => {
    const token = await tokenStorage.obtenerAccessToken();
    return token ? (parsearClaimsJwt(token)?.id ?? null) : null;
  };
  const repositorio = new HttpConversacionesRepository(http, obtenerMiId);
  const bloqueos = new HttpBloqueosRepository(http);
  const conexion = new ConexionChatSignalR({
    http,
    obtenerMiId,
    crearHub: () =>
      new HubConnectionBuilder()
        .withUrl(`${API_BASE_URL}${RUTA_HUB_CHAT}`, {
          // El token viaja como `access_token` en la URL de la conexión (ver el contrato).
          accessTokenFactory: async () =>
            (await tokenStorage.obtenerAccessToken()) ?? "",
        })
        .withAutomaticReconnect(ESPERAS_RECONEXION)
        .configureLogging(LogLevel.Warning)
        .build(),
  });
  return {
    conexion,
    camara,
    listar: new ListarConversaciones(repositorio),
    abrirDeAnuncio: new AbrirConversacionDeAnuncio(repositorio),
    cargar: new CargarConversacion(repositorio),
    marcarLeida: new MarcarConversacionLeida(repositorio),
    enviarTexto: new EnviarMensajeTexto(conexion),
    enviarFoto: new EnviarMensajeFoto(conexion),
    listarBloqueados: new ListarBloqueados(bloqueos),
    bloquear: new BloquearUsuario(bloqueos),
    desbloquear: new DesbloquearUsuario(bloqueos),
  };
}
