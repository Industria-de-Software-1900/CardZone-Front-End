import type { VerificarRouteParams } from "../features/auth/presentation/screens/VerificarScreen";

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
  Verificar?: VerificarRouteParams;
};
