import { useCallback, useMemo, useRef, useState } from "react";
import type { IniciarSesion } from "../../application/IniciarSesion";
import { CAMPOS_LOGIN } from "../../domain/entities/Login";
import type {
  CampoLogin,
  CredencialesLogin,
  ErroresLogin,
  SesionAutenticada,
} from "../../domain/entities/Login";
import type { LoginFallo } from "../../domain/errors/LoginFallo";
import {
  hayErroresLogin,
  validarLogin,
} from "../../domain/validation/reglasLogin";

const DATOS_INICIALES: CredencialesLogin = {
  identificador: "",
  contrasena: "",
};

const TODOS_TOCADOS = Object.fromEntries(
  CAMPOS_LOGIN.map((c) => [c, true]),
) as Record<CampoLogin, boolean>;

const MENSAJE_GENERAL: Record<
  "credencialesInvalidas" | "red" | "servidor" | "inesperado",
  string
> = {
  credencialesInvalidas: "Usuario o contraseña incorrectos",
  red: "No hay conexión. Revise su internet e inténtelo de nuevo.",
  servidor:
    "Tuvimos un problema en el servidor. Inténtelo de nuevo en unos minutos.",
  inesperado: "Ocurrió un error inesperado. Inténtelo de nuevo.",
};

export function useLoginForm(
  iniciarSesion: IniciarSesion,
  onExito: (sesion: SesionAutenticada) => void,
) {
  const [datos, setDatos] = useState<CredencialesLogin>(DATOS_INICIALES);
  const [tocados, setTocados] = useState<Partial<Record<CampoLogin, boolean>>>(
    {},
  );
  const [erroresServidor, setErroresServidor] = useState<ErroresLogin>({});
  const [errorGeneral, setErrorGeneral] = useState<string | undefined>();
  const [enviando, setEnviando] = useState(false);
  const enviandoRef = useRef(false);

  const erroresLocales = useMemo(() => validarLogin(datos), [datos]);

  const errores = useMemo<ErroresLogin>(() => {
    const visibles: ErroresLogin = {};
    for (const campo of CAMPOS_LOGIN) {
      const mensaje =
        erroresServidor[campo] ??
        (tocados[campo] ? erroresLocales[campo] : undefined);
      if (mensaje) visibles[campo] = mensaje;
    }
    return visibles;
  }, [erroresLocales, erroresServidor, tocados]);

  const cambiar = useCallback((campo: CampoLogin, valor: string) => {
    setDatos((anterior) => ({ ...anterior, [campo]: valor }));
    setErrorGeneral(undefined);
    setErroresServidor((anterior) => {
      if (!anterior[campo]) return anterior;
      const copia = { ...anterior };
      delete copia[campo];
      return copia;
    });
  }, []);

  const alSalir = useCallback((campo: CampoLogin) => {
    setTocados((anterior) =>
      anterior[campo] ? anterior : { ...anterior, [campo]: true },
    );
  }, []);

  const aplicarFallo = useCallback((fallo: LoginFallo) => {
    switch (fallo.tipo) {
      case "validacion":
        setErroresServidor(fallo.errores);
        break;
      case "cuentaBloqueada":
        setErrorGeneral(
          fallo.tiempoEspera
            ? `Cuenta bloqueada temporalmente. Inténtelo de nuevo en ${fallo.tiempoEspera}.`
            : (fallo.mensaje ??
                "Cuenta bloqueada temporalmente. Inténtelo más tarde."),
        );
        break;
      case "limite":
        setErrorGeneral(
          fallo.tiempoEspera
            ? `Demasiados intentos. Espere ${fallo.tiempoEspera} e inténtelo de nuevo.`
            : "Demasiados intentos. Espere unos minutos e inténtelo de nuevo.",
        );
        break;
      default:
        setErrorGeneral(MENSAJE_GENERAL[fallo.tipo]);
    }
  }, []);

  const enviar = useCallback(async () => {
    if (enviandoRef.current) return;

    setTocados(TODOS_TOCADOS);
    setErrorGeneral(undefined);
    if (hayErroresLogin(erroresLocales)) return;

    enviandoRef.current = true;
    setEnviando(true);
    try {
      const resultado = await iniciarSesion.ejecutar(datos);
      if (resultado.ok) {
        onExito(resultado.value);
        return;
      }
      aplicarFallo(resultado.error);
    } finally {
      enviandoRef.current = false;
      setEnviando(false);
    }
  }, [aplicarFallo, datos, erroresLocales, iniciarSesion, onExito]);

  return { datos, errores, errorGeneral, enviando, cambiar, alSalir, enviar };
}
