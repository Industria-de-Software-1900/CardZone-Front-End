import { useState } from "react";
import {
  mensajeCuentaFallo,
  mensajeFalloEnvioCorreo,
  validarNuevaContrasena,
} from "../../domain/Cuenta";
import type { DependenciasCuenta } from "../DependenciasCuenta";

export const MENSAJE_ENLACE_ENVIADO =
  "Si el correo existe, te enviamos un enlace para cambiar tu contraseña.";

/** HU-01.3: pedir el enlace. La respuesta es la misma exista o no el correo. */
export function useRecuperarCuenta(
  deps: Pick<DependenciasCuenta, "solicitarRecuperacion">,
) {
  const [correo, setCorreo] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const enviar = async () => {
    if (enviando) return;
    setEnviando(true);
    setError(null);
    const r = await deps.solicitarRecuperacion.ejecutar(correo);
    setEnviando(false);
    if (r.ok) setEnviado(true);
    else setError(mensajeFalloEnvioCorreo(r.error));
  };

  return {
    correo,
    cambiarCorreo: (v: string) => {
      setCorreo(v);
      setError(null);
    },
    enviando,
    enviado,
    error,
    enviar,
  };
}

/** HU-01.3: nueva contraseña desde el enlace del correo. */
export function useRestablecerContrasena(
  deps: Pick<DependenciasCuenta, "restablecerContrasena">,
  correo: string,
  token: string,
  onListo: () => void,
) {
  const [contrasena, setContrasena] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const [intentado, setIntentado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [enlaceInvalido, setEnlaceInvalido] = useState(!correo || !token);

  const errores = intentado
    ? validarNuevaContrasena(contrasena, confirmacion)
    : {};

  const enviar = async () => {
    if (enviando) return;
    setIntentado(true);
    setError(null);
    const validacion = validarNuevaContrasena(contrasena, confirmacion);
    if (validacion.contrasena || validacion.confirmacion) return;
    setEnviando(true);
    const r = await deps.restablecerContrasena.ejecutar(
      { correo, token, nuevaContrasena: contrasena },
      confirmacion,
    );
    setEnviando(false);
    if (r.ok) return onListo();
    if (r.error.tipo === "enlace-invalido") setEnlaceInvalido(true);
    setError(mensajeCuentaFallo(r.error));
  };

  return {
    contrasena,
    setContrasena,
    confirmacion,
    setConfirmacion,
    errores,
    enviando,
    error,
    enlaceInvalido,
    enviar,
  };
}
