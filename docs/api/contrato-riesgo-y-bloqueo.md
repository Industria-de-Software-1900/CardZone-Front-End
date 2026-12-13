# Contrato de HU-07.3 · Riesgo y bloqueo (SUPUESTO del front)

Estado: **el backend aún lo está construyendo.** El front ya está listo; esto es lo que espera.
Al conectar el backend real, solo hay que ajustar `HttpBloqueosRepository` (rutas), `bloqueosMapper`
y los campos marcados «HU-07.3» en `features/mensajes/infrastructure/dto/MensajesDto.ts`.
La BD ya tiene `mensaje.marcado_riesgo`, `bloqueo (usuario_id, bloqueado_id)` y `palabra_riesgo`.

## Mensajes con riesgo
- `MensajeDto` (REST y evento `MensajeRecibido` del hub) agrega `marcadoRiesgo: boolean`.
- El front muestra bajo la burbuja: «Posible riesgo: no pague ni comparta datos personales fuera de CARDZONE.»
- El servidor decide qué es riesgo (tabla `palabra_riesgo`); el front no filtra ni bloquea el envío.

## Bloqueos (todos `[Authorize]`)
| Verbo y ruta | Cuerpo | Respuesta |
|---|---|---|
| `GET /api/v1/bloqueos` | — | 200 `[{ usuarioId, nombreUsuario, bloqueadoEn }]` |
| `POST /api/v1/bloqueos` | `{ usuarioId }` | 200/201/204; repetirlo no falla; 404 si el usuario no existe; 400/422 si es uno mismo |
| `DELETE /api/v1/bloqueos/{usuarioId}` | — | 204; si no estaba bloqueado, no falla |

## Conversación
- `ConversacionDto` agrega `bloqueadoPorMi: boolean` y `bloqueadoPorOtro: boolean`.
- Con bloqueo (en cualquier sentido) el servidor rechaza el envío (REST de foto: 403/422 con `ProblemDetails`;
  hub: `HubException` con el mensaje). El front deshabilita el campo y muestra el aviso, pero muestra el mensaje del servidor si llega.
- Las pantallas muestran el `detail` del `ProblemDetails` en 400/413/415/422.

## Pendiente de acordar con backend
- Si el bloqueo oculta o no las conversaciones previas en la bandeja.
- Si el bloqueado recibe un aviso (hoy el front solo le dice «No puede enviar mensajes a este usuario»).
