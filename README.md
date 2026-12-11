# CardZone Front-End

Aplicación cliente multiplataforma (Android, iOS y Web) construida con **React Native** y **Expo** para el marketplace **CardZone**, orientado a la compra, venta e intercambio (_trade_) de **cartas coleccionables (TCG)** y **videojuegos**.

---

## Tabla de contenidos

- [Descripción general](#descripción-general)
- [Requerimientos](#requerimientos)
- [Instalación y configuración](#instalación-y-configuración)
- [Variables de entorno y conexión al backend](#variables-de-entorno-y-conexión-al-backend)
- [Comandos disponibles](#comandos-disponibles)
- [Arquitectura y estructura del proyecto](#arquitectura-y-estructura-del-proyecto)
- [Funcionalidades actuales](#funcionalidades-actuales)
- [Sistema de diseño](#sistema-de-diseño)
- [Integración continua (CI)](#integración-continua-ci)
- [Licencia](#licencia)

---

## Descripción general

CardZone Front-End implementa los flujos de usuario del marketplace siguiendo **Clean Architecture** orientada a _features_, principios **SOLID**, inversión de dependencias mediante un _Composition Root_ (`src/di/`) y separación explícita entre dominio, casos de uso, infraestructura (clientes HTTP, adaptadores/mappers y almacenamiento) y presentación.

### Stack tecnológico

| Área                  | Tecnología / Librería                                                          |
| --------------------- | ------------------------------------------------------------------------------ |
| Framework             | Expo (`~58.0.23`), React (`19.3.0`), React Native (`0.88.1`), React Native Web |
| Lenguaje              | TypeScript (`~6.0.3`, modo `strict`)                                           |
| Navegación            | `@react-navigation/native` y `@react-navigation/native-stack`                  |
| Estado en memoria     | Zustand (`^5.1.0`)                                                             |
| Almacenamiento seguro | `expo-secure-store` (móvil) y almacenamiento protegido (web)                   |
| Tipografías           | `@expo-google-fonts/orbitron` y `@expo-google-fonts/montserrat`                |
| Pruebas               | Jest (`~30.5.2`), `jest-expo`, `react-test-renderer`                           |
| Calidad de código     | ESLint (`eslint-config-expo`), Prettier                                        |

---

## Requerimientos

Antes de ejecutar el proyecto, asegúrate de contar con:

- **Node.js** `20` o superior (la CI del proyecto valida sobre Node `20`)
- **npm** (incluido con Node.js)
- **Git**
- **Para ejecutar en móvil:**
  - Aplicación **Expo Go** en tu teléfono Android o iOS (en la misma red Wi-Fi/LAN que tu PC), o
  - Emulador de **Android Studio** / Simulador de **Xcode** (en macOS)
- **Backend CardZone (.NET)** ejecutándose localmente (por defecto en el puerto `5075`) o accesible mediante URL para consumir los endpoints reales (`/api/v1/...`).

---

## Instalación y configuración

1. **Clonar el repositorio:**

   ```bash
   git clone https://github.com/Industria-de-Software-1900/CardZone-Front-End.git
   cd CardZone-Front-End
   ```

2. **Instalar dependencias:**

   ```bash
   npm install
   ```

   _(Nota: Si utilizas `npm ci` en un entorno limpio y el lockfile difiere por dependencias opcionales de plataforma, `npm install` sincroniza correctamente `node_modules`. Al agregar nuevas librerías compatibles con el SDK de Expo, utiliza siempre `npx expo install <paquete>`)._

3. **Configurar variables de entorno:**

   Crea el archivo `.env` a partir de `.env.example`:

   ```bash
   cp .env.example .env
   ```

   Edita `.env` si tu backend corre en una URL distinta a `http://localhost:5075`.

---

## Variables de entorno y conexión al backend

El archivo `.env.example` define:

```env
# URL base de la API del Backend CardZone (.NET)
# Por defecto corre en el puerto 5075 (launchSettings.json)
EXPO_PUBLIC_API_URL=http://localhost:5075
```

La resolución de la URL base en tiempo de ejecución está centralizada en `src/core/config/env.ts` (`resolverApiBaseUrl`):

- **Web:** usa `EXPO_PUBLIC_API_URL` o `http://localhost:5075`.
- **Dispositivo físico con Expo Go:** si `EXPO_PUBLIC_API_URL` apunta a `localhost`/`127.0.0.1`, detecta automáticamente la IP LAN del equipo anfitrión mediante `Constants.expoConfig?.hostUri` (por ejemplo, `http://192.168.1.X:5075`).
- **Emulador Android clásico (sin `hostUri`):** usa `http://10.0.2.2:5075`.
- **IP explícita o URL remota:** si defines una IP LAN o dominio remoto en `EXPO_PUBLIC_API_URL`, tiene prioridad en móvil.

---

## Comandos disponibles

### Ejecución en desarrollo

```bash
# Iniciar servidor de desarrollo Expo (menú interactivo para Web, Android, iOS y QR)
npm start

# Iniciar limpiando caché de Metro Bundler (útil tras instalar nuevas dependencias)
npx expo start --clear

# Abrir directamente en navegador Web
npm run web

# Abrir en emulador / dispositivo Android
npm run android

# Abrir en simulador / dispositivo iOS
npm run ios
```

### Calidad de código y pruebas

```bash
# Ejecutar linter (ESLint / Expo)
npm run lint

# Verificar tipos de TypeScript sin emitir archivos
npm run typecheck

# Verificar formato de código con Prettier
npm run format:check

# Aplicar formato automático con Prettier
npm run format

# Ejecutar suite de pruebas unitarias (modo watch)
npm test

# Ejecutar todas las pruebas una sola vez (como en CI)
npm test -- --watchAll=false
```

### Diagnóstico de Expo

```bash
# Diagnosticar problemas de dependencias o configuración del proyecto Expo
npx expo-doctor

# Ajustar versiones de paquetes incompatibles con el SDK actual
npx expo install --fix
```

---

## Arquitectura y estructura del proyecto

```text
CardZone-Front-End/
├── App.tsx                       # Raíz de la app: carga fuentes, DI providers y navegación
├── index.ts                      # Punto de entrada (registerRootComponent)
├── app.json                      # Configuración de Expo (iconos, plataformas)
├── package.json                  # Dependencias y scripts
├── tsconfig.json                 # Configuración estricta de TypeScript
├── .env.example                  # Plantilla de variables de entorno
├── .github/workflows/ci-app.yml  # Pipeline de CI en GitHub Actions
└── src/
    ├── components/               # Componentes UI reutilizables (TopNavBar, TextField, SelectField, etc.)
    ├── core/                     # Infraestructura transversal
    │   ├── auth/                 # Contexto global de sesión y parser de claims JWT
    │   ├── config/               # Resolución adaptativa de URL del backend
    │   ├── http/                 # Puerto HttpClient, FetchHttpClient y AuthenticatedHttpClient
    │   ├── result/               # Tipo Result<T, E> (ok / fail) para flujo sin excepciones
    │   └── storage/              # TokenStorage y SecureTokenStorage (SecureStore / Web)
    ├── di/                       # Composition Root (crearDependenciasAuth, crearDependenciasPublicar)
    ├── features/                 # Módulos organizados por historia/dominio
    │   ├── auth/                 # Login, Registro, Confirmación, Recuperación, Perfil y Verificación
    │   │   ├── domain/           # Entidades, reglas de validación, errores y puertos
    │   │   ├── application/      # Casos de uso (IniciarSesion, RegistrarCuenta, CerrarSesion, etc.)
    │   │   ├── infrastructure/   # Repositorios HTTP, DTOs y mappers
    │   │   └── presentation/     # Pantallas, hooks y contexto de dependencias
    │   ├── catalog/              # Exploración de catálogo (ExplorarScreen)
    │   └── publicar/             # Flujo de publicación de artículos (Paso 1 de 3 y borrador)
    │       ├── domain/           # Entidades de borrador/catálogos, puerto y estrategias de validación
    │       ├── application/      # Caso de uso ObtenerCatalogosPublicacion y puerto del store
    │       ├── infrastructure/   # Repositorio HTTP (/api/v1/catalogos), mappers, respaldo y Zustand store
    │       └── presentation/     # Stepper, formularios por categoría, hooks y pantallas
    ├── navigation/               # AuthNavigator (Native Stack) y AuthStackParamList
    └── theme/                    # Tokens oficiales de diseño (colores, fuentes, espaciado, radios)
```

### Principios y patrones aplicados

- **Clean Architecture + DIP:** las capas de dominio y aplicación dependen únicamente de interfaces (_ports_), nunca de `fetch`, `SecureStore` o `Zustand` directamente.
- **Patrón Result (`Result<T, E>`):** los casos de uso y repositorios devuelven resultados tipados (`ok` / `fail`) evitando excepciones para errores esperados de negocio o red.
- **Patrón Strategy:** reglas de validación independientes por categoría de artículo (`Carta` vs `Videojuego`) en `src/features/publicar/domain/validation/reglasPaso1.ts`.
- **Patrón Adapter / Mapper:** aislamiento entre contratos HTTP del backend y entidades de dominio (`registroMapper.ts`, `catalogosMapper.ts`).
- **Patrón Composition Root:** ensamblado centralizado de dependencias en `src/di/`.

---

## Funcionalidades actuales

- **Autenticación y gestión de sesión:**
  - Inicio de sesión (`LoginScreen`) con manejo de errores `401`/`429`, cuenta regresiva ante bloqueo temporal, parseo de JWT y renovación de sesión (`AuthenticatedHttpClient`).
  - Registro de cuenta (`RegistroScreen`) con selector de ciudad (`GET /api/v1/catalogos/ciudades` con respaldo local) y confirmación (`ConfirmacionCuentaScreen`).
  - Flujos de recuperación de cuenta (`RecuperarCuentaScreen`), verificación (`VerificarScreen`) y perfil de usuario (`PerfilScreen`, `PerfilPublicoScreen`).
- **Explorar catálogo:**
  - Pantalla `ExplorarScreen` con pestañas de **Videojuegos** y **Cartas(TCG)**, precios en tipografía `Orbitron` y acceso al perfil y flujo de venta.
- **Publicar artículo — Paso 1 de 3 (`PublicarPaso1Screen`):**
  - Stepper de progreso (`1 Detalles`, `2 Fotos`, `3 Precio`).
  - Tabs **Carta** y **Videojuego** que cambian dinámicamente los campos obligatorios mostrados:
    - **Carta:** nombre, juego, set o edición, idioma, condición y graduada (sí/no).
    - **Videojuego:** nombre, plataforma, región, contenido y condición.
  - Carga de opciones para selectores desde `GET /api/v1/catalogos` (con respaldo local si el servidor no responde).
  - Botón **Siguiente** deshabilitado mientras falte algún campo obligatorio.
  - Borrador persistido en memoria (`useBorradorPublicacionStore`), conservando los datos al navegar al Paso 2 (`PublicarPaso2Screen`) y volver atrás.

---

## Sistema de diseño

Todos los estilos consumen los tokens definidos en `src/theme/tokens.ts`:

- **Colores:**
  - Fondo principal: `#080A0D`
  - Superficie / Paneles: `#11151C`
  - Borde: `#1F2937`
  - Primario (Marca / Botones / Enlaces): `#0799F5`
  - Texto principal / secundario: `#FFFFFF` / `#9CA3AF`
  - Estados: Trade `#15803D`, Condición `#EAB308`, Error `#EF4444`
- **Tipografías:**
  - Títulos y precios: `Orbitron` (`Orbitron_900Black`, `Orbitron_700Bold`)
  - Cuerpo, etiquetas y botones: `Montserrat` (`Montserrat_400Regular`, `Montserrat_600SemiBold`, `Montserrat_700Bold`)

---

## Integración continua (CI)

El workflow `.github/workflows/ci-app.yml` se ejecuta automáticamente en cada _Pull Request_ hacia `main` y `develop` usando Node.js `20` y valida en orden:

1. `npm ci`
2. `npm run lint`
3. `npm run format:check`
4. `npm run typecheck`
5. `npm test -- --watchAll=false`

---

## Licencia

Este proyecto está bajo la **Licencia MIT**. Consulta el archivo [LICENSE](./LICENSE) para más detalles.
