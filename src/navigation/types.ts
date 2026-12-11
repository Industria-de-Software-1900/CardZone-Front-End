import type { ParametrosBusqueda } from "../features/busqueda/domain/services/parametrosUrl";
import type { VerificarRouteParams } from "../features/auth/presentation/screens/VerificarScreen";

export type AuthStackParamList = {
  Login: undefined;
  Registro: undefined;
  ConfirmacionCuenta: undefined;
  RecuperarCuenta: undefined;
  /** Búsqueda y resultados; los parámetros son los filtros que viajan en la URL en web. */
  Inicio: undefined;
  PublicacionDetalle: { id: string };
  Explorar: ParametrosBusqueda | undefined;
  Perfil: undefined;
  PublicarPaso1: undefined;
  PublicarPaso2: undefined;
  PublicarPaso3: undefined;
  PublicarCompletado: { publicacionId: string };
  Verificar?: VerificarRouteParams;
};
