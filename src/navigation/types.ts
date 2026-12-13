import type { VerificarRouteParams } from "../features/auth/presentation/screens/VerificarScreen";
import type {
  EstadoPedido,
  TipoHistorial,
} from "../features/pedidos/domain/entities/Pedido";
import type { ParametrosNuevaAlerta } from "../features/alertas/domain/services/formularioInicialDeAlerta";
import type { ParametrosBusqueda } from "../features/catalog/domain/entities/FiltrosBusqueda";

export type AuthStackParamList = {
  Landing: undefined;
  /** `aviso`: mensaje al llegar (p. ej. contraseña cambiada); `siguiente`: a dónde ir tras entrar. */
  Login: { aviso?: string; siguiente?: "Verificar" } | undefined;
  Registro: undefined;
  ConfirmacionCuenta: undefined;
  RecuperarCuenta: undefined;
  /** Abre desde el enlace del correo (HU-01.3). */
  RestablecerContrasena: { correo?: string; token?: string } | undefined;
  Explorar: undefined;
  Perfil: undefined;
  /** Panel del vendedor (HU-10.2). */
  PanelVendedor: undefined;
  /** Destino provisional de secciones cuyo flujo aún no existe. */
  Proximamente: { titulo: string };
  /** Buscador con filtros (HU-03.2). En web los filtros van en la URL. */
  Busqueda: ParametrosBusqueda | undefined;
  /** Mis publicaciones del vendedor (HU-02.4). */
  MisPublicaciones: undefined;
  /** Carga un anuncio propio y abre los 3 pasos de publicar para editarlo. */
  EditarPublicacion: { id: string };
  /** Anuncios guardados en la cuenta (HU-03.4). */
  MisDeseos: undefined;
  /** Alertas de búsqueda (HU-03.4). */
  MisAlertas: undefined;
  /** Crear alerta; puede venir precargada con la búsqueda actual. */
  NuevaAlerta: ParametrosNuevaAlerta | undefined;
  /** Avisos de la cuenta (HU-03.4). */
  Notificaciones: undefined;
  PreferenciasNotificacion: undefined;
  PublicarPaso1: undefined;
  PublicarPaso2: undefined;
  PublicarPaso3: undefined;
  DetallePublicacion: { id: string };
  PerfilPublico: { vendedorId: string };
  PublicarCompletado: { publicacionId: string };
  /** Historial de compras y ventas. En web la pestaña y el estado van en la URL. */
  MisPedidos: { tipo?: TipoHistorial; estado?: EstadoPedido } | undefined;
  /** Seguimiento de un pedido (pantalla provisional). */
  /** `estado` y `contraparte` vienen del historial: con Completado se puede calificar (HU-08.1). */
  SeguimientoPedido: {
    id: string;
    metodoPago?: string;
    estado?: string;
    contraparte?: string;
  };
  /** Confirmar pedido: pago y entrega (HU-05.1). */
  Checkout: { publicacionId: string; ofertaId?: string };
  /** Cola del verificador (HU-04.2, solo rol Verificador). */
  PanelVerificador: undefined;
  /** Precios de destacados y planes (HU-15.5, solo administradores). */
  PreciosAdmin: undefined;
  /** Reporte de verificación de una solicitud. */
  ReporteVerificacion: { id: string };
  /** Bandeja de conversaciones (HU-07.1). */
  Conversaciones: undefined;
  /** Personas que usted bloqueó (HU-07.3). */
  UsuariosBloqueados: undefined;
  /** Chat de una conversación con mensajes en vivo (HU-07.1). */
  Chat: { conversacionId: string };
  Verificar?: VerificarRouteParams;
};
