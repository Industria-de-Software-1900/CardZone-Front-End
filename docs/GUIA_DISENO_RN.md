# CARDZONE · Guía de diseño para React Native (web + Android)

> Instrucciones obligatorias para quien escriba UI en este repo (personas o IA).
> Fuente de verdad de valores: `src/theme/tokens.ts`. Si esta guía y el código chocan, gana el código y se corrige la guía.

## 0. Reglas de oro (léelas primero)

1. **Cero valores sueltos.** Prohibido escribir `#hex`, `fontSize`, `fontFamily`, márgenes o radios dentro de un componente. Todo viene de `theme/tokens.ts`.
2. **Solo tema oscuro.** No existe modo claro. Fondo de pantalla = `colors.background`.
3. **Se reutiliza antes de crear.** Antes de un componente nuevo, revisa `src/components/`: `AppText`, `TextField`, `PasswordField`, `SelectField`, `PrimaryButton`, `ErrorMessage`, `Logotipo`. Una pantalla no usa `<Text>` ni `<TextInput>` directos.
4. **Pulsable = mínimo 48 × 48.** Si el dibujo es menor, se agranda con `hitSlop` o `minHeight: MIN_TOUCH`.
5. **El color nunca es la única señal.** Error = color + icono + texto. Estado = color + etiqueta.
6. **Nada de `fontWeight` con fuentes propias.** El peso está en el nombre de la familia (`Montserrat_700Bold`). En Android, `fontWeight` con fuente personalizada se ignora o cae a la fuente del sistema.
7. **Textos en español de Honduras, trato de "usted".** Moneda en Lempiras. Sin anglicismos de interfaz ("Iniciar sesión", no "Login").
8. **Una pantalla, un propósito, una acción principal** (un solo botón azul relleno por pantalla).

## 1. Paleta

### 1.1 Colores y uso

| Token | Hex | Úsalo para | Nunca para |
|---|---|---|---|
| `background` | `#080A0D` | Fondo de pantalla | Tarjetas |
| `surface` | `#11151C` | Tarjetas, inputs, hojas inferiores, barra de navegación | Fondo de pantalla |
| `border` | `#1F2937` | Contorno de tarjetas y separadores (decorativo) | Borde de inputs |
| `borderInput` | `#6B7280` | Borde de campos de texto en reposo | Decoración |
| `primary` | `#0799F5` | Botón principal, enlaces, precios, icono de Zona Protegida, foco | Texto largo, errores |
| `text` | `#FFFFFF` | Títulos, cuerpo, valores | — |
| `textSecondary` | `#9CA3AF` | Subtítulos, ayudas, metadatos | Etiquetas de campos (usar `text`) |
| `placeholder` | `#8B95A5` | Texto de ejemplo dentro de inputs | Información esencial |
| `success` | `#22C55E` | Completado, disponible, "Compra completada" | Texto blanco encima |
| `trade` | `#15803D` | Etiqueta "Cambio" (texto blanco encima) | Estados de éxito |
| `warning` | `#F59E0B` | Plazo por vencer, pendiente, **"Sin protección"** | Errores |
| `error` / `errorText` | `#EF4444` / `#F87171` | Borde+icono / texto de error | Botones (usar `errorSolid`) |
| `errorSolid` | `#DC2626` | Botón destructivo ("Cancelar pedido") con texto blanco | — |
| `disabledBg` / `disabledText` | `#1F2937` / `#8B95A5` | Botón deshabilitado | — |

**Semántica en una línea:** azul = acción y protección · verde = completado/cambio · ámbar = atención · rojo = error o destructivo.

### 1.2 Contraste verificado (WCAG 2.1, calculado)

| Combinación | Ratio | Veredicto |
|---|---|---|
| Blanco / Fondo | 19.8 | AAA |
| Blanco / Panel | 18.3 | AAA |
| Texto secundario / Fondo · Panel | 7.8 · 7.2 | AAA |
| Placeholder / Fondo | 6.6 | AA |
| Azul / Fondo · Panel | 6.5 · 6.0 | AA (texto) |
| **Blanco / Azul de marca** | **3.1** | **Falla AA para texto normal** |
| **Fondo oscuro / Azul de marca** | **6.5** | AA → `onPrimary` |
| Blanco / Verde `#22C55E` | 2.3 | Falla → usar `onSuccess` (oscuro, 8.7) |
| Verde / Panel | 8.0 | AAA (verde como texto/icono) |
| Blanco / Trade `#15803D` | 5.0 | AA |
| Ámbar `#F59E0B` / Fondo | 9.2 | AAA |
| Error `#EF4444` / Panel | 4.9 | AA solo como icono/borde |
| `errorText` `#F87171` / Panel | 6.6 | AA texto |
| Blanco / `errorSolid` `#DC2626` | 4.8 | AA |
| Texto deshabilitado / `disabledBg` | 4.9 | AA |
| `borderInput` `#6B7280` / Panel | 3.8 | Cumple 3:1 de componentes UI |
| `border` `#1F2937` / Fondo | 1.4 | Decorativo, no comunica nada por sí solo |

**Decisión pendiente del equipo (botón principal):** el diseño de Figma pone texto blanco sobre el azul y eso da 3.1:1. Esta guía deja `onPrimary = #080A0D` (texto oscuro, 6.5:1), que mantiene el azul exacto de la marca. Si prefieren texto blanco, hay que oscurecer el relleno del botón (no la marca) hasta pasar 4.5:1. Cámbienlo en un solo lugar: `colors.onPrimary`.

### 1.3 Reglas de color

- Máximo **un** botón primario relleno por pantalla; los demás son secundarios (borde `primary`, texto `primary`) o de texto.
- Texto sobre un color de estado: usa siempre su pareja `on*` del token.
- Los precios van en `primary` con `typography.price`.
- No se usan gradientes ni sombras de color. En fondo oscuro la elevación se marca con **borde + `surface`**, no con sombra.
- Imágenes de cartas: nunca se tiñen ni se les superpone color; solo `overlay` en modales.

## 2. Tipografía

**Familias** (paquetes `@expo-google-fonts/orbitron` y `@expo-google-fonts/montserrat`):

| Rol | Familia en código |
|---|---|
| Titulares, precios, logotipo | `Orbitron_700Bold` (logo y cifras hero: `Orbitron_900Black`) |
| Cuerpo, etiquetas, botones, menús | `Montserrat_400Regular`, `_500Medium`, `_600SemiBold`, `_700Bold` |

**Escala** (`typography` en tokens; tamaño / interlineado en dp):

| Variante | Fuente | Tamaño/Interlineado | Uso |
|---|---|---|---|
| `logo` | Orbitron 900 | 22/28 | "CARDZONE" (solo texto, sin ícono) |
| `h1` | Orbitron 700 | 28/34 | Título de pantalla (uno por pantalla) |
| `h2` | Orbitron 700 | 22/28 | Secciones |
| `h3` | Montserrat SemiBold | 18/24 | Subsecciones, títulos de tarjeta |
| `price` | Orbitron 700 | 24/30 | Precio en detalle |
| `priceSmall` | Orbitron 700 | 16/22 | Precio en tarjetas de lista |
| `body` | Montserrat Regular | 16/24 | Texto general |
| `bodySmall` | Montserrat Regular | 14/20 | Metadatos, ayudas |
| `label` | Montserrat SemiBold | 14/20 | Etiqueta de campo |
| `button` | Montserrat Bold | 16/20 | Texto de botones |
| `caption` | Montserrat Medium | 12/16 | Notas al pie (mínimo absoluto) |
| `tag` | Montserrat Bold | 12/16, +0.4 | NM, Cambio, Protegido |
| `input` | Montserrat Regular | 16/22 | Texto dentro de campos |

**Reglas**

- Nada por debajo de **12 dp**. El texto de entrada es **16** (evita el zoom automático en iOS web).
- Orbitron es ancha: úsala para ≤ 3 líneas cortas. Párrafos, formularios y listas largas van en Montserrat.
- Orbitron solo en mayúsculas para el logotipo; titulares en oración normal.
- Todo texto pasa por `<AppText variant="…">`. Ese componente aplica `allowFontScaling` y `maxFontSizeMultiplier` (`maxFontScale.display` 1.2 para Orbitron; `maxFontScale.body` 1.5 para Montserrat).
- Alineación a la izquierda por defecto; centrado solo en estados vacíos, confirmaciones y logotipo.
- Una línea ideal ≤ 60 caracteres; descripciones largas se cortan con `numberOfLines` y "Ver más".
- Carga: `useFonts({...})` y mantener el splash (`expo-splash-screen`) hasta que termine. Probar que `á é í ó ú ñ ¿ ¡` se vean bien en Orbitron antes de usarla en titulares con acentos.

```ts
// src/theme/fonts.ts
import { useFonts } from 'expo-font';
import { Orbitron_700Bold, Orbitron_900Black } from '@expo-google-fonts/orbitron';
import { Montserrat_400Regular, Montserrat_500Medium, Montserrat_600SemiBold, Montserrat_700Bold }
  from '@expo-google-fonts/montserrat';

export const useCardzoneFonts = () =>
  useFonts({ Orbitron_700Bold, Orbitron_900Black, Montserrat_400Regular,
             Montserrat_500Medium, Montserrat_600SemiBold, Montserrat_700Bold });
```

## 3. Espaciado, radios y layout

- Escala: **4 · 8 · 12 · 16 · 24 · 32 · 48** (`spacing`). Prohibido 5, 10, 15, 18, 20…
- Margen horizontal de pantalla: `spacing.lg` (16). Separación entre secciones: `spacing.xl` (24). Dentro de una tarjeta: `spacing.lg`. Entre campos de formulario: `spacing.lg`.
- Radios: inputs `sm` (8) · tarjetas `md` (12) · hojas inferiores `lg` (16) · botones y chips `pill` (999) · etiquetas `xs` (6).
- Lienzo móvil de diseño: **390 × 844**. En web, el contenido de formularios se centra con `contentMaxWidth` (480).
- Usar `SafeAreaView`/`useSafeAreaInsets` en cabecera y barra inferior. Formularios dentro de `KeyboardAvoidingView` + `ScrollView` con `keyboardShouldPersistTaps="handled"`.
- Layout con flexbox y `gap`; sin anchos fijos en dp para texto.
- Cartas TCG: imagen con `aspectRatio = cardAspectRatio` (63/88) y `resizeMode="contain"`; cuadrícula de 2 columnas en móvil, 3–4 en web ancho.

## 4. Componentes base (contrato visual)

**Botón (`PrimaryButton`)** – alto mínimo 48, radio `pill`, ancho completo en formularios.
Estados: normal `primary`/`onPrimary` · presionado `opacity.pressed` · cargando (spinner a la izquierda, texto "Creando cuenta…", no pulsable) · deshabilitado `disabledBg`/`disabledText`. Variantes: `primary`, `secondary` (borde `primary`), `text`, `danger` (`errorSolid`).

**Campo de texto (`TextField`)** – etiqueta arriba (`label`, color `text`), altura mínima 48, fondo `surface`, radio 8, borde 1 `borderInput`.
Foco: borde 2 `primary`. Error: borde 2 `error` + icono + mensaje (`ErrorMessage`, `errorText`, `bodySmall`) debajo. Ayuda: `bodySmall` en `textSecondary` debajo, reemplazada por el error cuando existe. Nunca se usa solo el placeholder como etiqueta.

**Tarjeta** – `surface`, borde 1 `border`, radio 12, padding 16, sin sombra.

**Etiquetas (tags)** – radio 6, `typography.tag`, padding 8×4. "Cambio": `trade`/`onTrade`. Condición (NM, LP…): pendiente de confirmar el hex de Figma. "Sin protección": `warning` como texto/borde. "Protegido": `primary`.

**Zona Protegida** – siempre con icono de escudo en `primary` y la leyenda de la etapa vigente; no se promete custodia de dinero hasta tener alianza regulada (ver documento de producto). Estados de pedido: Pagado · Enviado · Recibido · Completado (verde) · Reclamo (ámbar).

**Navegación** – barra inferior `surface` con borde superior `border`; ícono 24, etiqueta `caption`, activo `primary`, inactivo `textSecondary`. Máximo 5 destinos.

**Listas/estados vacíos/errores de red** – siempre los tres estados: cargando (esqueleto sobre `surface`), vacío (ilustración simple + `h3` + acción) y error (mensaje + botón "Reintentar").

**Formato de datos**
- Moneda: `L 1,250.00` (prefijo "L", espacio, miles con coma, dos decimales). Usar un formateador propio en `core/format`; no depender de `Intl` en Hermes/Android.
- Teléfono: mostrar `+504 9999-9999`, guardar `+50499999999`.
- Fechas: `11 dic 2026`, zona America/Tegucigalpa.

## 5. Formularios y validación

- Validar **en línea al salir del campo** (blur) y al enviar; las mismas reglas del back, una regla por clase en `domain/` (Strategy).
- El botón "Crear cuenta" se deshabilita mientras el formulario sea inválido o esté enviando.
- Un error 409 se muestra **debajo del campo repetido** (usuario o correo), no en una alerta.
- Teclados: correo `email-address`, teléfono `phone-pad`, contraseña `secureTextEntry` con botón mostrar/ocultar; `autoComplete` y `textContentType` correctos.
- Mensajes cortos, concretos y en "usted": "Ingrese un correo válido", no "Error 422".

## 6. Accesibilidad

- Todo elemento pulsable lleva `accessibilityRole` y `accessibilityLabel`; los iconos solos, siempre.
- Los campos exponen su error con `accessibilityHint`/`accessibilityLiveRegion="polite"` para que el lector de pantalla lo anuncie.
- Imágenes de cartas: `accessibilityLabel="{nombre} {condición}"`.
- Respetar "reducir movimiento" (`AccessibilityInfo.isReduceMotionEnabled`); animaciones de `motion.fast/base` (120–200 ms), nada parpadeante.
- Probar con tamaño de fuente del sistema al 130 % y 200 % sin que se corte contenido.
- Orden de foco igual al orden visual.

## 7. Íconos e imágenes

- Un solo set de íconos (trazo uniforme, 24 dp por defecto: `iconSize`). Color heredado de tokens, nunca hex.
- El logotipo es solo texto "CARDZONE" en Orbitron 900 (`Logotipo`); no se usa ícono ni versión distinta.
- Imágenes remotas con `expo-image` (caché, placeholder `surface`). Peso máximo por foto de publicación: se define con el back (pendiente).

## 8. Arquitectura (resumen de reglas ya acordadas)

```
src/
  core/            Result, HttpClient (puerto), FetchHttpClient, env
  features/<f>/
    domain/        entidades, reglas de validación (sin React, sin red)
    application/   casos de uso
    infrastructure/ repositorios HTTP, mappers (DTO ⇄ dominio)
    presentation/  pantallas, hooks ViewModel, componentes propios
  components/      UI compartida (solo depende de theme)
  theme/           tokens.ts, fonts.ts
  navigation/  di/
```

- Dependencias: `presentation → application → domain`; `infrastructure → domain`. `domain` no importa nada externo.
- Errores como `Result<T, E>`; no se lanzan excepciones para flujos esperados.
- Las pantallas no llaman a `fetch`: usan un hook ViewModel que recibe el caso de uso inyectado (Context en `di/`).
- Un componente hace una cosa; las reglas de negocio nunca viven en JSX.
- Nombres de archivo: componentes `PascalCase.tsx`, hooks `useXxx.ts`, reglas `reglasXxx.ts`.

## 9. Lista de revisión antes de un PR

- [ ] Sin `#hex`, `fontSize`, `fontFamily` ni números de espaciado sueltos (buscar con `grep -rE "#[0-9A-Fa-f]{3,8}|fontSize:|fontFamily:" src --include=*.tsx`).
- [ ] Sin `fontWeight` en estilos.
- [ ] Todo pulsable ≥ 48 dp y con `accessibilityLabel`.
- [ ] Estados cargando / vacío / error / deshabilitado resueltos.
- [ ] Probado en web (≥ 1280 px y 390 px) y en emulador Android.
- [ ] Textos en español de Honduras, moneda con formato `L 0.00`.
- [ ] Tests de reglas de dominio y de casos de uso pasan; `tsc --noEmit` limpio.

## 10. Pendientes por confirmar

1. Botón principal: texto oscuro (recomendado, 6.5:1) o relleno más oscuro con texto blanco.
2. Hex de `Estado/Condición` en Figma (NM, LP, MP…) para agregarlo a `tokens.ts`.
3. Si se crea `Estado/Advertencia #F59E0B` como estilo en Figma, para que coincida con `warning`.
4. Tamaño y peso máximo de fotos de publicaciones.
