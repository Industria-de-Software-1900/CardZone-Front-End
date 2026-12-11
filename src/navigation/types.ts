import type { VerificarRouteParams } from "../features/auth/presentation/screens/VerificarScreen";
import type { ParametrosBusqueda } from "../features/catalog/domain/entities/FiltrosBusqueda";

export type AuthStackParamList = {
  Login: undefined;
  Registro: undefined;
  ConfirmacionCuenta: undefined;
  RecuperarCuenta: undefined;
  Explorar: undefined;
  Perfil: undefined;
  PublicarPaso1: undefined;
  PublicarPaso2: undefined;
  PublicarPaso3: undefined;
  Buscar: ParametrosBusqueda | undefined;
  DetallePublicacion: { id: string };
  PerfilPublico: { vendedorId: string };
  Verificar?: VerificarRouteParams;
};
