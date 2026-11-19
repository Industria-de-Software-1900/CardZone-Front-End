import { useCallback, useMemo, useRef, useState } from "react";
import type { RegistrarCuenta } from "../../application/RegistrarCuenta";
import { CAMPOS_REGISTRO } from "../../domain/entities/Registro";
import type {
  CampoRegistro,
  DatosRegistro,
  ErroresRegistro,
} from "../../domain/entities/Registro";
import type { RegistroFallo } from "../../domain/errors/RegistroFallo";
import {
  hayErrores,
  validarRegistro,
} from "../../domain/validation/reglasRegistro";

const DATOS_INICIALES: DatosRegistro = {
  usuario: "",
  correo: "",
  telefono: "",
  ciudad: null,
  contrasena: "",
  confirmarContrasena: "",
};

const TODOS_TOCADOS = Object.fromEntries(
  CAMPOS_REGISTRO.map((c) => [c, true]),
) as Record<CampoRegistro, boolean>;

const MENSAJE_GENERAL: Record<
  "conflicto" | "limite" | "red" | "servidor" | "inesperado",
  string
> = {
  conflicto: "Ya existe una cuenta con esos datos.",
  limite: "Demasiados intentos. Espere unos minutos e inténtelo de nuevo.",
  red: "No hay conexión. Revise su internet e inténtelo de nuevo.",
  servidor:
    "Tuvimos un problema en el servidor. Inténtelo de nuevo en unos minutos.",
  inesperado: "Ocurrió un error inesperado. Inténtelo de nuevo.",
};

/**
 * ViewModel del formulario de registro: guarda el estado y decide qué mostrar.
 * Las reglas viven en el dominio y el envío en el caso de uso; aquí no hay lógica de negocio.
 */
export function useRegistroForm(
  registrarCuenta: RegistrarCuenta,
  onExito: () => void,
) {
  const [datos, setDatos] = useState<DatosRegistro>(DATOS_INICIALES);
  const [tocados, setTocados] = useState<
    Partial<Record<CampoRegistro, boolean>>
  >({});
  const [erroresServidor, setErroresServidor] = useState<ErroresRegistro>({});
  const [errorGeneral, setErrorGeneral] = useState<string | undefined>();
  const [enviando, setEnviando] = useState(false);
  const enviandoRef = useRef(false); // evita doble envío aunque se toque dos veces muy rápido

  const erroresLocales = useMemo(() => validarRegistro(datos), [datos]);

  /** Un campo muestra error del servidor siempre, y el local solo si ya fue tocado. */
  const errores = useMemo<ErroresRegistro>(() => {
    const visibles: ErroresRegistro = {};
    for (const campo of CAMPOS_REGISTRO) {
      const mensaje =
        erroresServidor[campo] ??
        (tocados[campo] ? erroresLocales[campo] : undefined);
      if (mensaje) visibles[campo] = mensaje;
    }
    return visibles;
  }, [erroresLocales, erroresServidor, tocados]);

  const cambiar = useCallback(
    <K extends CampoRegistro>(campo: K, valor: DatosRegistro[K]) => {
      setDatos((anterior) => ({ ...anterior, [campo]: valor }));
      // Al corregir un campo se quita el error que vino del servidor para ese campo.
      setErroresServidor((anterior) => {
        if (!anterior[campo]) return anterior;
        const { [campo]: _quitado, ...resto } = anterior;
        return resto;
      });
    },
    [],
  );

  const alSalir = useCallback((campo: CampoRegistro) => {
    setTocados((anterior) =>
      anterior[campo] ? anterior : { ...anterior, [campo]: true },
    );
  }, []);

  const aplicarFallo = useCallback((fallo: RegistroFallo) => {
    switch (fallo.tipo) {
      case "validacion":
        setErroresServidor(fallo.errores);
        break;
      case "conflicto":
        setErroresServidor(fallo.errores);
        if (!hayErrores(fallo.errores))
          setErrorGeneral(fallo.mensaje ?? MENSAJE_GENERAL.conflicto);
        break;
      default:
        setErrorGeneral(MENSAJE_GENERAL[fallo.tipo]);
    }
  }, []);

  const enviar = useCallback(async () => {
    if (enviandoRef.current) return;

    setTocados(TODOS_TOCADOS);
    setErrorGeneral(undefined);
    if (hayErrores(erroresLocales)) return; // los errores ya se muestran bajo cada campo

    enviandoRef.current = true;
    setEnviando(true);
    try {
      const resultado = await registrarCuenta.ejecutar(datos);
      if (resultado.ok) {
        onExito();
        return;
      }
      aplicarFallo(resultado.error);
    } finally {
      enviandoRef.current = false;
      setEnviando(false);
    }
  }, [aplicarFallo, datos, erroresLocales, onExito, registrarCuenta]);

  return { datos, errores, errorGeneral, enviando, cambiar, alSalir, enviar };
}
