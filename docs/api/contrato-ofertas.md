# Contrato de ofertas (HU-07.2)

> **Estado:** implementado en el backend (`OfertasController`). **Cambio vigente:** aceptar NO crea el pedido;
> el comprador lo crea con `POST /api/v1/ofertas/{id}/pedido` (`{ metodoPago, tipoEntrega, puntoEncuentro }` → 201 `PedidoCreadoResponse`).
> `pedidoId` llega en el `OfertaDto` cuando el pedido ya existe; repetir el pago responde 409 `PedidoExistente` con `pedidoId`.
> Lo que diga la regla R11/R12 sobre crear el pedido al aceptar queda reemplazado por esto.
> El frontend ya consume este contrato (`src/features/ofertas/infrastructure/HttpOfertasRepository.ts`).
> Si el backend cambia una ruta, un campo o un código, actualice este archivo y el repositorio/mapper.

Historia: *como comprador quiero ofrecer otro precio por un producto, y como vendedor quiero poder
aceptar, rechazar o realizar una contraoferta.*

Convenciones: las mismas del resto de la API. Rutas bajo `/api/v1`, JSON en camelCase, JWT Bearer,
errores como `ProblemDetails` (`ValidationProblemDetails` en 400) y montos en lempiras (`decimal`,
2 decimales).

---

## 1. Reglas de negocio (el backend es la autoridad)

El frontend valida lo mismo para dar respuesta inmediata, pero **el backend debe repetir todas las
validaciones**.

| # | Regla | Error |
|---|---|---|
| R1 | Solo se oferta en publicaciones `Activa` con modalidad `Venta` o `VentaTrade` | 409 `PublicacionNoActiva` |
| R2 | El vendedor no puede ofertar en su propio anuncio | 403 |
| R3 | `0 < monto < precioPublicado` | 400 `errors.monto` |
| R4 | `monto ≥ 50 % del precioPublicado` (mínimo redondeado al centavo hacia arriba) | 400 `errors.monto` |
| R5 | Una sola oferta abierta (`Pendiente` o `Contraofertada`) por comprador y publicación | 409 `OfertaActivaExistente` (+ `conversacionId`) |
| R6 | Negociación por turnos: responde quien recibió el último monto. `Pendiente` → responde el vendedor; `Contraofertada` → responde el comprador | 409 `NoEsSuTurno` |
| R7 | Una contraoferta debe quedar **estrictamente** entre el último monto del comprador y el último del vendedor (al inicio, el del vendedor es `precioPublicado`). También cumple R3 y R4 | 400 `errors.monto` |
| R8 | Cada monto da a la otra parte **48 h** para responder (`venceEn = ahora + 48 h`). Al vencer, la oferta pasa a `Vencida` (job o evaluación perezosa al leer o responder) | 409 `OfertaVencida` |
| R9 | Una oferta `Aceptada`, `Rechazada` o `Vencida` ya no se responde | 409 `OfertaResuelta` / `OfertaVencida` |
| R10 | Solo comprador y vendedor de la oferta pueden verla o responderla | 403 |
| R11 | **Aceptar crea el pedido** con `total = montoActual` (no el precio publicado), en estado `Pendiente` y con pago `PendienteComprobante`, igual que una compra. Se guarda `oferta.pedidoId` | — |
| R12 | **Aceptar es idempotente.** Si la oferta ya está `Aceptada`, responde 200 con la misma oferta y el mismo `pedidoId`, **sin crear otro pedido**. Use una transacción y bloqueo/concurrencia optimista sobre la oferta | — |

Pendiente de decisión del negocio (el frontend no asume nada):

- Qué pasa con la publicación al aceptar (por ejemplo, pasarla a `EnNegociacion` o `Vendida`).
- Qué pasa con otras ofertas abiertas de **otros** compradores sobre la misma publicación cuando
  se acepta una.

## 2. Modelo

### `OfertaDto` (respuesta de todos los endpoints)

```json
{
  "id": "o1",
  "publicacionId": "a1",
  "conversacionId": "c1",
  "compradorId": "u1",
  "vendedorId": "v1",
  "precioPublicado": 1200.0,
  "montoActual": 1100.0,
  "estado": "Contraofertada",
  "rondas": [
    { "autorId": "u1", "monto": 900.0, "creadaEn": "2026-12-12T10:00:00Z" },
    { "autorId": "v1", "monto": 1100.0, "creadaEn": "2026-12-12T11:00:00Z" }
  ],
  "venceEn": "2026-12-14T11:00:00Z",
  "pedidoId": null,
  "creadaEn": "2026-12-12T10:00:00Z",
  "publicacion": { "titulo": "Charizard Base Set", "fotoUrl": "https://…/1.jpg" }
}
```

| Campo | Notas |
|---|---|
| `precioPublicado` | Precio de la publicación **al crear la oferta** (copia, no referencia). |
| `montoActual` | Último monto propuesto; es el que se acepta. |
| `estado` | `Pendiente` \| `Contraofertada` \| `Aceptada` \| `Rechazada` \| `Vencida`. Sugerido: `Core/Constants/EstadosOferta.cs`. |
| `rondas` | Historial de montos, cada uno con su autor. |
| `venceEn` | `null` cuando la oferta está resuelta. |
| `pedidoId` | Solo cuando `estado = Aceptada`. |

Tablas sugeridas: `Ofertas` (con `PedidoId` único y nullable, más un índice único filtrado
`(PublicacionId, CompradorId)` mientras el estado esté abierto, para R5) y `RondasOferta`.

## 3. Endpoints

| Método | Ruta | Cuerpo | Éxito |
|---|---|---|---|
| POST | `/api/v1/ofertas` | `{ "publicacionId": "a1", "monto": 900.0 }` | **201** `OfertaDto` |
| GET | `/api/v1/ofertas/{id}` | — | 200 `OfertaDto` |
| GET | `/api/v1/conversaciones/{conversacionId}/ofertas` | — | 200 `OfertaDto[]` (más reciente al final) |
| POST | `/api/v1/ofertas/{id}/aceptar` | — | 200 `OfertaDto` con `pedidoId` |
| POST | `/api/v1/ofertas/{id}/rechazar` | — | 200 `OfertaDto` |
| POST | `/api/v1/ofertas/{id}/contraofertar` | `{ "monto": 1100.0 }` | 200 `OfertaDto` |

`POST /api/v1/ofertas` abre (o reutiliza) la conversación comprador–vendedor de esa publicación,
igual que `POST /api/v1/conversaciones { publicacionId }`, y devuelve su `conversacionId`. Así el
frontend puede ofrecer "Ir al chat" justo después de enviar la oferta.

## 4. Errores

| Status | Cuerpo | Cuándo |
|---|---|---|
| 400 | `ValidationProblemDetails` con `errors.monto: ["La oferta mínima es L 600.00."]` | R3, R4, R7 |
| 401 | — | Sin sesión o token vencido |
| 403 | `ProblemDetails` | R2, R10 |
| 404 | `ProblemDetails` | La oferta, la publicación o la conversación no existen |
| 409 | `ProblemDetails` + extensión `code` (y `conversacionId` en `OfertaActivaExistente`) | R1, R5, R6, R8, R9 |

Ejemplo de 409:

```json
{
  "title": "Conflict",
  "status": 409,
  "detail": "Ya tiene una oferta en curso para esta publicación.",
  "code": "OfertaActivaExistente",
  "conversacionId": "c1"
}
```

Códigos: `OfertaActivaExistente`, `NoEsSuTurno`, `OfertaResuelta`, `OfertaVencida`,
`PublicacionNoActiva`. Con un código desconocido, el frontend muestra el `detail`.

> Nota para el frontend: `GET /conversaciones/{id}/ofertas` con 404 se interpreta como "sin
> ofertas". Así el chat sigue funcionando mientras esta ruta no exista.

## 5. Tiempo real (SignalR, hub `/hubs/chat`)

No hace falta un evento nuevo. **Cada cambio de una oferta (crear, contraofertar, aceptar, rechazar,
vencer) publica un mensaje de sistema** en la conversación y lo emite con el evento existente
`MensajeRecibido` a ambos participantes. El `MensajeDto` agrega un campo:

```json
{
  "id": "m10",
  "conversacionId": "c1",
  "autorId": "v1",
  "texto": "Contraofertó L 1,100.00",
  "fotoUrl": null,
  "ofertaId": "o1",
  "enviadoEn": "2026-12-12T11:00:00Z"
}
```

- `ofertaId` también viene en `GET /api/v1/conversaciones/{id}/mensajes`.
- Textos sugeridos: `Ofreció L 900.00`, `Contraofertó L 1,100.00`, `Aceptó la oferta de L 1,100.00`,
  `Rechazó la oferta`, `La oferta venció sin respuesta`.
- `autorId` es quien hizo la acción (en un vencimiento puede ser el vendedor).
- El `ultimoMensaje` de `GET /api/v1/conversaciones` puede ser uno de estos textos.

Al recibir un mensaje con `ofertaId`, el frontend vuelve a pedir
`GET /conversaciones/{id}/ofertas` y redibuja la tarjeta con el estado vigente.

## 6. Panel del vendedor

`GET /api/v1/vendedor/resumen` ya contempla la acción pendiente `OfertasSinResponder`: debe contar
las ofertas `Pendiente` (no vencidas) de las publicaciones del vendedor.
