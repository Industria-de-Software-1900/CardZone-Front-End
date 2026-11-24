import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";
import type { TokenStorage } from "../storage/TokenStorage";
import type { TokensAuth } from "../../features/auth/domain/entities/CredencialesLogin";
import {
  parsearClaimsJwt,
  esTokenExpirado,
  type UsuarioSesion,
} from "./jwtParser";
import type { CerrarSesion } from "../../features/auth/application/CerrarSesion";
import type { RenovarSesion } from "../../features/auth/application/RenovarSesion";

export interface AuthContextValue {
  estaAutenticado: boolean;
  usuario: UsuarioSesion | null;
  cargando: boolean;
  iniciarSesion: (tokens: TokensAuth) => Promise<void>;
  cerrarSesion: () => Promise<void>;
  actualizarAccessToken: (nuevoAccessToken: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export interface AuthStateProviderProps {
  tokenStorage: TokenStorage;
  cerrarSesionUseCase: CerrarSesion;
  renovarSesionUseCase?: RenovarSesion;
  children: ReactNode;
}

export function AuthStateProvider({
  tokenStorage,
  cerrarSesionUseCase,
  renovarSesionUseCase,
  children,
}: AuthStateProviderProps) {
  const [usuario, setUsuario] = useState<UsuarioSesion | null>(null);
  const [cargando, setCargando] = useState(true);

  // Inicialización de sesión al montar
  useEffect(() => {
    let montado = true;

    async function inicializarSesion() {
      try {
        const { accessToken, refreshToken } =
          await tokenStorage.obtenerTokens();
        if (!accessToken) {
          if (montado) setCargando(false);
          return;
        }

        const claims = parsearClaimsJwt(accessToken);
        if (claims && !esTokenExpirado(claims.expiracion)) {
          if (montado) {
            setUsuario(claims);
            setCargando(false);
          }
          return;
        }

        // Si expiró pero tenemos refreshToken, intentar renovar
        if (refreshToken && renovarSesionUseCase) {
          const res = await renovarSesionUseCase.ejecutar();
          if (res.ok && montado) {
            const nuevosClaims = parsearClaimsJwt(res.value.accessToken);
            setUsuario(nuevosClaims);
            setCargando(false);
            return;
          }
        }

        // Si no se pudo restaurar, limpiar
        await tokenStorage.eliminarTokens();
        if (montado) {
          setUsuario(null);
          setCargando(false);
        }
      } catch {
        if (montado) {
          setUsuario(null);
          setCargando(false);
        }
      }
    }

    void inicializarSesion();

    return () => {
      montado = false;
    };
  }, [tokenStorage, renovarSesionUseCase]);

  const iniciarSesion = useCallback(
    async (tokens: TokensAuth) => {
      await tokenStorage.guardarTokens(tokens.accessToken, tokens.refreshToken);
      const claims = parsearClaimsJwt(tokens.accessToken);
      setUsuario(claims);
    },
    [tokenStorage],
  );

  const cerrarSesion = useCallback(async () => {
    try {
      await cerrarSesionUseCase.ejecutar();
    } finally {
      setUsuario(null);
    }
  }, [cerrarSesionUseCase]);

  const actualizarAccessToken = useCallback((nuevoAccessToken: string) => {
    const claims = parsearClaimsJwt(nuevoAccessToken);
    if (claims) {
      setUsuario(claims);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      estaAutenticado: Boolean(usuario),
      usuario,
      cargando,
      iniciarSesion,
      cerrarSesion,
      actualizarAccessToken,
    }),
    [usuario, cargando, iniciarSesion, cerrarSesion, actualizarAccessToken],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthState(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error(
      "useAuthState debe ser utilizado dentro de un AuthStateProvider",
    );
  }
  return context;
}
