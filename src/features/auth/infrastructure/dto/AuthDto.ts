export interface LoginRequestDto {
  usuarioCorreo: string;
  contrasena: string;
  dispositivo?: string;
}

export interface LoginResponseDto {
  accessToken: string;
  accessTokenExpiraEn: string;
  refreshToken: string;
  tokenType: string;
}

export interface RefreshRequestDto {
  refreshToken: string;
}

export interface RefreshResponseDto {
  accessToken: string;
  accessTokenExpiraEn: string;
  refreshToken: string;
  tokenType: string;
}

export interface LogoutRequestDto {
  refreshToken: string;
}

/** Formato RFC 7807 (ProblemDetails / ValidationProblemDetails) emitido por ASP.NET Core */
export interface ProblemDetailsDto {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  segundosRestantes?: number;
  errors?: Record<string, string[] | string>;
}
