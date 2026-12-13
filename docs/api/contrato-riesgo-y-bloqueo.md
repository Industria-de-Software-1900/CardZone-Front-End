# Contrato de HU-07.3 · Riesgo y bloqueo

Estado: **conectado** al backend (`BloqueosController`, `ConversacionesController`, `ChatHub`).

## Mensajes con riesgo
- `MensajeDto` (REST y evento `MensajeRecibido`) trae `marcadoRiesgo: boolean`, según `palabra_riesgo`.
- El front muestra bajo la burbuja: «Posible riesgo: no pague ni comparta datos personales fuera de CARDZONE.»
  No filtra ni impide el envío: el servidor decide.

## Bloqueos (`[Authorize]`)
| Verbo y ruta | Cuerpo | Respuesta |
|---|---|---|
| `GET /api/v1/bloqueos` | — | 200 `[{ usuarioId, nombreUsuario, bloqueadoEn }]` |
| `POST /api/v1/bloqueos` | `{ usuarioId }` | 204 (repetirlo no falla); 400 (validación o uno mismo); 404 si el usuario no existe |
| `DELETE /api/v1/bloqueos/{usuarioId}` | — | 204 (si no estaba bloqueado, no falla) |

## Conversación
- `ConversacionDto` trae `bloqueadoPorMi` y `bloqueadoPorOtro`.
- Con un bloqueo en cualquier dirección no se envían mensajes ni se abren conversaciones nuevas:
  422 `ProblemDetails` con `codigo: "USUARIO_BLOQUEADO"` y `detail: "No puede enviar mensajes a este usuario."`
  (REST: foto y abrir conversación; hub: `HubException` con ese mensaje). El front muestra el `detail`.
