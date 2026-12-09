import type { VerificarRouteParams } from "../features/auth/presentation/screens/VerificarScreen";

export type AuthStackParamList = {
  Login: undefined;
  Registro: undefined;
  ConfirmacionCuenta: undefined;
  RecuperarCuenta: undefined;
  Explorar: undefined;
  Perfil: undefined;
  Verificar?: VerificarRouteParams;
};
