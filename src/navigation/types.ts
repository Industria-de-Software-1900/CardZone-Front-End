import type { VerificarRouteParams } from "../features/auth/presentation/screens/VerificarScreen";
import type { ParametrosBusqueda } from "../features/catalog/domain/entities/FiltrosBusqueda";

export type AuthStackParamList = {
  Login: undefined;
  Registro: undefined;
  ConfirmacionCuenta: undefined;
  RecuperarCuenta: undefined;
  Explorar: undefined;
  Perfil: undefined;
  /** Panel del vendedor (HU-10.2). */
  PanelVendedor: undefined;
  /** Destino provisional de secciones cuyo flujo aún no existe. */
  Proximamente: { titulo: string };
  /** Buscador con filtros (HU-03.2). En web los filtros van en la URL. */
  Busqueda: ParametrosBusqueda | undefined;
  PublicarPaso1: undefined;
  PublicarPaso2: undefined;
  PublicarPaso3: undefined;
  DetallePublicacion: { id: string };
  PerfilPublico: { vendedorId: string };
  PublicarCompletado: { publicacionId: string };
  Verificar?: VerificarRouteParams;
};
