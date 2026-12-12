import React, { useEffect } from "react";
import { formatearLempiras } from "../../../../core/format/moneda";
import { montoMinimo } from "../../domain/validation/reglasOferta";
import { useDependenciasOfertas } from "../DependenciasOfertas";
import {
  MENSAJE_OFERTA_ENVIADA,
  useHacerOferta,
} from "../hooks/useHacerOferta";
import { ModalMontoOferta } from "./ModalMontoOferta";

/** "Hacer oferta" desde el detalle (Figma 03. Detalle/Oferta). */
export function HacerOfertaModal({
  visible,
  publicacionId,
  titulo,
  precioPublicado,
  onCerrar,
  onIrAlChat,
  onSesionExpirada,
}: {
  visible: boolean;
  publicacionId: string;
  titulo: string;
  precioPublicado: number;
  onCerrar: () => void;
  onIrAlChat: (conversacionId: string) => void;
  onSesionExpirada: () => void;
}) {
  const { hacerOferta } = useDependenciasOfertas();
  const vm = useHacerOferta(hacerOferta, publicacionId, precioPublicado);
  const { reiniciar, sesionExpirada } = vm;

  useEffect(() => {
    if (!visible) reiniciar();
  }, [visible, reiniciar]);

  useEffect(() => {
    if (sesionExpirada) onSesionExpirada();
  }, [sesionExpirada, onSesionExpirada]);

  const irAlChat = () => {
    if (vm.conversacionId) onIrAlChat(vm.conversacionId);
  };

  return (
    <ModalMontoOferta
      visible={visible}
      titulo="Hacer oferta"
      producto={titulo}
      precioPublicado={precioPublicado}
      ayuda={`Mínimo ${formatearLempiras(montoMinimo(precioPublicado))}. El vendedor tiene 48 h para responder.`}
      monto={vm.monto}
      errorMonto={vm.errorMonto}
      errorGeneral={vm.errorGeneral}
      enviando={vm.enviando}
      textoEnviar="Enviar oferta"
      onCambiarMonto={vm.cambiarMonto}
      onSalirDelCampo={vm.alSalir}
      onEnviar={() => void vm.enviar()}
      onCerrar={onCerrar}
      exito={
        vm.enviada
          ? {
              mensaje: MENSAJE_OFERTA_ENVIADA,
              textoAccion: "Ir al chat",
              onAccion: irAlChat,
            }
          : null
      }
      accionError={
        !vm.enviada && vm.conversacionId
          ? { texto: "Ver la oferta en el chat", onPress: irAlChat }
          : null
      }
    />
  );
}
