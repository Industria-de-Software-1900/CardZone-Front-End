import React, { useState } from "react";
import { ConfirmarModal } from "../../../../components/ConfirmarModal";
import { formatearLempiras } from "../../../../core/format/moneda";
import type { Oferta } from "../../domain/entities/Oferta";
import { autorDelMontoActual } from "../../domain/services/turnoOferta";
import {
  contextoContraoferta,
  validarMontoOferta,
} from "../../domain/validation/reglasOferta";
import type {
  ResultadoRespuesta,
  RespuestaOferta,
} from "../hooks/useOfertasChat";
import { ModalMontoOferta } from "./ModalMontoOferta";
import { TarjetaOferta } from "./TarjetaOferta";

type Confirmacion = Exclude<RespuestaOferta, "contraofertar">;

/**
 * La tarjeta de una oferta en el chat con sus diálogos: confirmar aceptar o rechazar,
 * y el formulario de la contraoferta (validado contra el rango de la negociación).
 */
export function OfertaEnChat({
  oferta,
  miId,
  nombreInterlocutor,
  ahora,
  procesando,
  onResponder,
  onIrAlPago,
}: {
  oferta: Oferta;
  miId: string | null;
  nombreInterlocutor: string;
  ahora: Date;
  procesando: boolean;
  onResponder: (
    oferta: Oferta,
    respuesta: RespuestaOferta,
    monto?: string,
  ) => Promise<ResultadoRespuesta>;
  onIrAlPago: (pedidoId: string) => void;
}) {
  const [confirmar, setConfirmar] = useState<Confirmacion | null>(null);
  const [contraofertando, setContraofertando] = useState(false);
  const [monto, setMonto] = useState("");
  const [errorMonto, setErrorMonto] = useState<string | null>(null);
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const montoTexto = formatearLempiras(oferta.montoActual);

  const validar = (valor: string) => {
    const r = validarMontoOferta(valor, contextoContraoferta(oferta));
    setErrorMonto(r.ok ? null : r.mensaje);
    return r.ok;
  };

  const cerrarContraoferta = () => {
    setContraofertando(false);
    setMonto("");
    setErrorMonto(null);
    setErrorGeneral(null);
  };

  const enviarContraoferta = async () => {
    if (procesando || !validar(monto)) return;
    const r = await onResponder(oferta, "contraofertar", monto);
    if (r.ok) return cerrarContraoferta();
    if (r.delMonto) setErrorMonto(r.mensaje);
    else setErrorGeneral(r.mensaje);
  };

  const confirmarRespuesta = () => {
    const respuesta = confirmar;
    setConfirmar(null);
    if (respuesta) void onResponder(oferta, respuesta);
  };

  return (
    <>
      <TarjetaOferta
        oferta={oferta}
        miId={miId}
        nombreInterlocutor={nombreInterlocutor}
        ahora={ahora}
        procesando={procesando}
        onAceptar={() => setConfirmar("aceptar")}
        onRechazar={() => setConfirmar("rechazar")}
        onContraofertar={() => setContraofertando(true)}
        onIrAlPago={onIrAlPago}
      />

      <ConfirmarModal
        visible={confirmar !== null}
        titulo={
          confirmar === "aceptar"
            ? `¿Aceptar ${montoTexto}?`
            : `¿Rechazar la oferta de ${montoTexto}?`
        }
        mensaje={
          confirmar === "aceptar"
            ? "Se creará el pedido con este monto y ya no se podrá cambiar."
            : "La negociación termina y ya no se podrá responder."
        }
        textoConfirmar={confirmar === "aceptar" ? "Aceptar" : "Rechazar"}
        tono={confirmar === "aceptar" ? "exito" : "peligro"}
        onConfirmar={confirmarRespuesta}
        onCancelar={() => setConfirmar(null)}
      />

      <ModalMontoOferta
        visible={contraofertando}
        titulo="Contraoferta"
        producto={oferta.publicacion.titulo}
        precioPublicado={oferta.precioPublicado}
        montoActual={{
          etiqueta:
            autorDelMontoActual(oferta) === "vendedor"
              ? "Contraoferta recibida"
              : "Oferta recibida",
          monto: oferta.montoActual,
        }}
        ayuda="Debe quedar entre la última oferta del comprador y lo que pide el vendedor."
        monto={monto}
        errorMonto={errorMonto}
        errorGeneral={errorGeneral}
        enviando={procesando}
        textoEnviar="Enviar contraoferta"
        onCambiarMonto={(valor) => {
          setMonto(valor);
          setErrorGeneral(null);
          if (errorMonto) validar(valor);
        }}
        onSalirDelCampo={() => {
          if (monto.trim() !== "") validar(monto);
        }}
        onEnviar={() => void enviarContraoferta()}
        onCerrar={cerrarContraoferta}
      />
    </>
  );
}
