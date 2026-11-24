import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { IniciarSesion } from "../../application/IniciarSesion";
import type { TokensAuth } from "../../domain/entities/CredencialesLogin";
import {
  hayErroresLogin,
  validarLogin,
  type ErroresLogin,
} from "../../domain/validation/reglasLogin";

export interface DatosLoginForm {
  usuarioCorreo: string;
  contrasena: string;
}

const DATOS_INICIALES: DatosLoginForm = {
  usuarioCorreo: "",
  contrasena: "",
};

export function useLoginForm(
  iniciarSesionUseCase: IniciarSesion,
  onExito: (tokens: TokensAuth) => void,
) {
  const [datos, setDatos] = useState<DatosLoginForm>(DATOS_INICIALES);
  const [tocados, setTocados] = useState<
    Partial<Record<keyof DatosLoginForm, boolean>>
  >({});
  const [erroresServidor, setErroresServidor] = useState<ErroresLogin>({});
  const [errorGeneral, setErrorGeneral] = useState<string | undefined>();
  const [segundosRestantes, setSegundosRestantes] = useState<
    number | undefined
  >();
  const [enviando, setEnviando] = useState(false);
  const temporizadorRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Contador regresivo para bloqueo 429
  useEffect(() => {
    if (segundosRestantes === undefined || segundosRestantes <= 0) return;

    temporizadorRef.current = setTimeout(() => {
      setSegundosRestantes((prev) => {
        if (prev === undefined || prev <= 1) {
          setErrorGeneral(undefined);
          return undefined;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (temporizadorRef.current) clearTimeout(temporizadorRef.current);
    };
  }, [segundosRestantes]);

  const erroresLocales = useMemo(() => validarLogin(datos), [datos]);

  const errores = useMemo<ErroresLogin>(() => {
    return {
      usuarioCorreo:
        erroresServidor.usuarioCorreo ??
        (tocados.usuarioCorreo ? erroresLocales.usuarioCorreo : undefined),
      contrasena:
        erroresServidor.contrasena ??
        (tocados.contrasena ? erroresLocales.contrasena : undefined),
    };
  }, [erroresLocales, erroresServidor, tocados]);

  const cambiar = useCallback(
    (campo: keyof DatosLoginForm, valor: string) => {
      setDatos((prev) => ({ ...prev, [campo]: valor }));
      setErroresServidor((prev) => ({ ...prev, [campo]: undefined }));
      if (errorGeneral && !segundosRestantes) {
        setErrorGeneral(undefined);
      }
    },
    [errorGeneral, segundosRestantes],
  );

  const alSalir = useCallback((campo: keyof DatosLoginForm) => {
    setTocados((prev) => ({ ...prev, [campo]: true }));
  }, []);

  const enviar = useCallback(async () => {
    if (
      enviando ||
      (segundosRestantes !== undefined && segundosRestantes > 0)
    ) {
      return;
    }

    setTocados({ usuarioCorreo: true, contrasena: true });
    setErrorGeneral(undefined);

    if (hayErroresLogin(erroresLocales)) {
      return;
    }

    setEnviando(true);
    try {
      const resultado = await iniciarSesionUseCase.ejecutar(datos);

      if (resultado.ok) {
        onExito(resultado.value);
        return;
      }

      const fallo = resultado.error;
      switch (fallo.tipo) {
        case "validacion":
          setErroresServidor(fallo.errores);
          break;
        case "credencialesInvalidas":
          // Backend HU-01.2: Mostrar siempre "Usuario o contraseña incorrectos"
          setErrorGeneral("Usuario o contraseña incorrectos");
          break;
        case "bloqueado":
          if (fallo.segundosRestantes) {
            setSegundosRestantes(fallo.segundosRestantes);
          }
          setErrorGeneral(fallo.mensaje);
          break;
        default:
          setErrorGeneral(fallo.mensaje);
          break;
      }
    } finally {
      setEnviando(false);
    }
  }, [
    datos,
    enviando,
    erroresLocales,
    iniciarSesionUseCase,
    onExito,
    segundosRestantes,
  ]);

  return {
    datos,
    errores,
    errorGeneral,
    segundosRestantes,
    enviando,
    cambiar,
    alSalir,
    enviar,
  };
}
