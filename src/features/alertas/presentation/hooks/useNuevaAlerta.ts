import { useCallback, useMemo, useState } from "react";
import { mensajeDeFallo } from "../../domain/errors/AlertasFallo";
import {
  validarAlerta,
  type CampoAlerta,
  type ErroresAlerta,
  type FormularioAlerta,
} from "../../domain/validation/reglasAlerta";
import type { DependenciasAlertas } from "../DependenciasAlertas";

/** ViewModel del formulario «Nueva alerta»; muestra los errores del servidor en su campo. */
export function useNuevaAlerta(
  crear: DependenciasAlertas["crear"],
  inicial: FormularioAlerta,
  onCreada: () => void,
) {
  const [formulario, setFormulario] = useState<FormularioAlerta>(inicial);
  const [tocados, setTocados] = useState<Partial<Record<CampoAlerta, true>>>(
    {},
  );
  const [intento, setIntento] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [servidor, setServidor] = useState<ErroresAlerta>({});
  const [sesionExpirada, setSesionExpirada] = useState(false);

  const locales = useMemo(() => validarAlerta(formulario), [formulario]);

  const errores = useMemo<ErroresAlerta>(() => {
    const visibles: ErroresAlerta = { ...servidor };
    for (const [campo, mensaje] of Object.entries(locales)) {
      const clave = campo as CampoAlerta;
      const visible = clave === "general" ? intento : intento || tocados[clave];
      if (visible && mensaje) visibles[clave] = mensaje;
    }
    return visibles;
  }, [locales, servidor, tocados, intento]);

  const cambiar = useCallback(
    <K extends keyof FormularioAlerta>(
      campo: K,
      valor: FormularioAlerta[K],
    ) => {
      setFormulario((previo) => ({ ...previo, [campo]: valor }));
      setServidor({});
    },
    [],
  );

  const seleccionarCategoria = useCallback((codigo: string | null) => {
    setFormulario((previo) => ({
      ...previo,
      categoria: codigo,
      condicion: [],
    }));
    setServidor({});
  }, []);

  const alternarCondicion = useCallback((codigo: string) => {
    setFormulario((previo) => ({
      ...previo,
      condicion: previo.condicion.includes(codigo)
        ? previo.condicion.filter((c) => c !== codigo)
        : [...previo.condicion, codigo],
    }));
    setServidor({});
  }, []);

  const marcarTocado = useCallback((campo: CampoAlerta) => {
    setTocados((previo) =>
      previo[campo] ? previo : { ...previo, [campo]: true },
    );
  }, []);

  const enviar = useCallback(async () => {
    setIntento(true);
    if (enviando || Object.keys(locales).length > 0) return;
    setEnviando(true);
    setServidor({});
    const res = await crear.ejecutar(formulario);
    setEnviando(false);
    if (res.ok) return onCreada();
    if (res.error.tipo === "sesion") setSesionExpirada(true);
    setServidor(
      res.error.tipo === "validacion"
        ? res.error.errores
        : { general: mensajeDeFallo(res.error) },
    );
  }, [crear, enviando, formulario, locales, onCreada]);

  return {
    formulario,
    errores,
    enviando,
    sesionExpirada,
    cambiar,
    seleccionarCategoria,
    alternarCondicion,
    marcarTocado,
    enviar,
  };
}
