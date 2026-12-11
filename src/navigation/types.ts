import type { VerificarRouteParams } from "../features/auth/presentation/screens/VerificarScreen";

export type AuthStackParamList = {
  Login: undefined;
  Registro: undefined;
  ConfirmacionCuenta: undefined;
  RecuperarCuenta: undefined;
  Explorar: undefined;
  Perfil: undefined;
  Busqueda: { q: string };
  PublicarPaso1: undefined;
  PublicarPaso2: undefined;
  PublicarPaso3: undefined;
  PublicarCompletado: { publicacionId: string };
  Verificar?: VerificarRouteParams;
};
