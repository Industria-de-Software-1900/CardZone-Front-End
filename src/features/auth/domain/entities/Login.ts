export interface CredencialesLogin {
  identificador: string;
  contrasena: string;
}

export type CampoLogin = keyof CredencialesLogin;

export const CAMPOS_LOGIN: readonly CampoLogin[] = [
  "identificador",
  "contrasena",
];

export type ErroresLogin = Partial<Record<CampoLogin, string>>;

export interface SesionAutenticada {
  token: string;
  refreshToken?: string;
  usuario?: string;
  correo?: string;
}
