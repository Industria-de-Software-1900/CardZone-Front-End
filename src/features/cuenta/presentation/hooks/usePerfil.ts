import { useCallback, useState } from "react";
import { useConsulta } from "../../../../core/hooks/useConsulta";
import { fail } from "../../../../core/result/Result";
import {
  type CuentaFallo,
  type EdicionPerfil,
  type ErroresEdicionPerfil,
  mensajeCuentaFallo,
  type PerfilPublico,
  validarEdicionPerfil,
} from "../../domain/Cuenta";
import type { DependenciasCuenta } from "../DependenciasCuenta";

/** Perfil público de un vendedor (HU-01.5). */
export function usePerfilPublico(
  deps: Pick<DependenciasCuenta, "obtenerPerfil">,
  usuarioId: string,
) {
  const consulta = useConsulta<PerfilPublico, CuentaFallo>(
    useCallback(
      () => deps.obtenerPerfil.ejecutar(usuarioId),
      [deps, usuarioId],
    ),
  );
  return {
    ...consulta,
    mensajeError: consulta.error ? mensajeCuentaFallo(consulta.error) : null,
  };
}

/** Mi perfil: carga el propio perfil público y permite editarlo y cambiar la foto. */
export function useMiPerfil(
  deps: DependenciasCuenta,
  usuarioId: string | null,
) {
  const consulta = useConsulta<PerfilPublico, CuentaFallo>(
    useCallback(
      () =>
        usuarioId
          ? deps.obtenerPerfil.ejecutar(usuarioId)
          : Promise.resolve(fail<CuentaFallo>({ tipo: "sesion" })),
      [deps, usuarioId],
    ),
  );
  const [local, setLocal] = useState<PerfilPublico | null>(null);
  const perfil = local ?? consulta.datos;

  const [borrador, setBorrador] = useState<EdicionPerfil | null>(null);
  const [errores, setErrores] = useState<ErroresEdicionPerfil>({});
  const [guardando, setGuardando] = useState(false);
  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);

  const editar = () => {
    if (!perfil) return;
    setBorrador({
      nombreUsuario: perfil.nombreUsuario,
      ciudad: perfil.ciudad,
      descripcion: perfil.descripcion,
    });
    setErrores({});
    setAviso(null);
  };

  const cambiar = (campo: keyof EdicionPerfil, valor: string) => {
    setBorrador((b) => (b ? { ...b, [campo]: valor } : b));
    setErrores((e) => ({ ...e, [campo]: undefined }));
  };

  const guardar = async () => {
    if (!borrador || guardando) return;
    const validacion = validarEdicionPerfil(borrador);
    setErrores(validacion);
    if (Object.values(validacion).some(Boolean)) return;
    setGuardando(true);
    setAviso(null);
    const r = await deps.actualizarPerfil.ejecutar(borrador);
    setGuardando(false);
    if (!r.ok) return setAviso(mensajeCuentaFallo(r.error));
    // El PUT devuelve el perfil público sin anuncios en algunos casos: se conservan los cargados.
    setLocal({
      ...r.value,
      anuncios: r.value.anuncios.length
        ? r.value.anuncios
        : (perfil?.anuncios ?? []),
    });
    setBorrador(null);
    setAviso("Perfil actualizado.");
  };

  const cambiarFoto = async (origen: "camara" | "galeria") => {
    if (!perfil || subiendoFoto) return;
    setAviso(null);
    const elegida =
      origen === "camara"
        ? await deps.camara.tomarFoto()
        : await deps.camara.elegirImagen();
    if (!elegida.ok)
      return setAviso(
        elegida.error === "sin-permiso"
          ? "Activa el permiso de cámara en los ajustes para tomar la foto."
          : "La cámara no está disponible. Elige una imagen de la galería.",
      );
    if (!elegida.value) return; // Canceló.
    setSubiendoFoto(true);
    const r = await deps.cambiarFoto.ejecutar(elegida.value);
    setSubiendoFoto(false);
    if (!r.ok) return setAviso(mensajeCuentaFallo(r.error));
    setLocal({ ...perfil, fotoUrl: r.value });
    setAviso("Foto actualizada.");
  };

  return {
    cargando: consulta.cargando,
    mensajeError: consulta.error ? mensajeCuentaFallo(consulta.error) : null,
    recargar: consulta.recargar,
    perfil,
    borrador,
    editando: borrador !== null,
    errores,
    guardando,
    subiendoFoto,
    aviso,
    puedeTomarFoto: deps.camara.puedeTomarFoto,
    editar,
    cancelar: () => setBorrador(null),
    cambiar,
    guardar,
    cambiarFoto,
  };
}
