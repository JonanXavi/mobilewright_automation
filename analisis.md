# Análisis técnico del proyecto Mobilewright

**Revisión de referencia** `72e2651` · **Plataforma** Android · **Aplicación** Swag Labs Mobile App

El proyecto permite un **refactor incremental**. La separación entre pantallas, fixtures, datos y escenarios facilita corregir problemas concretos sin reconstruir el framework. La prioridad es conservar los 13 escenarios actuales y verificar su comportamiento después de cada cambio.

Este documento recoge la auditoría y las propuestas para una implementación posterior. Los ejemplos de configuración son orientativos. Las comprobaciones de la corrección de tipos se hicieron en una copia temporal.

## 1. Diagnóstico general

| Área | Hallazgo | Prioridad |
| --- | --- | --- |
| Arquitectura y datos | Buena separación mediante Screen Objects, fixtures y JSON | Baja |
| TypeScript | Dos errores comprobados en la configuración | Alta |
| Locators y navegación | Dependencia de posiciones, textos y desplazamientos consecutivos | Alta |
| Rendimiento | El carrito concentra el 58,5 % del tiempo acumulado | Alta |
| Assertions | Algunos pasos describen comprobaciones distintas de las implementadas | Media |
| Dependencias y código muerto | Imports transitivos, una utilidad sin consumidores y propiedades redundantes | Media |
| Allure | Funciona en los resultados existentes. Falta verificar evidencias de fallos | Media |
| ESLint y Prettier | Pendientes de configuración | Alta |
| Docker con AVD y Jenkins | Pendientes de implementación | Alta |
| README | Pendiente de redacción | Alta |

### Verificaciones realizadas

| Comprobación | Resultado |
| --- | --- |
| Descubrimiento de Mobilewright | 13 tests en 4 archivos |
| Últimos resultados disponibles en Allure | 13 aprobados |
| TypeScript | 2 errores |
| Dependencias directas instaladas | 8 |
| Emulador detectado | Pixel 7a, en línea |
| KVM en el host | Existe `/dev/kvm` |
| APK | Incluye bibliotecas para x86_64 |
| Estado del repositorio al auditar | Sin modificaciones |

Los resultados funcionales y las duraciones proceden de los archivos locales de Allure. Durante la auditoría se ejecutó el descubrimiento de pruebas, sin repetir la suite completa en el emulador. Queda pendiente comprobar la ejecución dentro de Docker y Jenkins.

| Suite | Casos |
| --- | ---: |
| [Login](tests/01_login.ui.spec.ts) | 6 |
| [Products](tests/02_products.ui.spec.ts) | 2 |
| [Cart](tests/03_cart.ui.spec.ts) | 4 |
| [Checkout](tests/04_checkout.ui.spec.ts) | 1 |
| **Total** | **13** |

## 2. Errores e inconsistencias

### 2.1. Selección del dispositivo

En [mobilewright.config.ts, línea 33](mobilewright.config.ts#L33), `deviceName: 'Pixel_7a'` provoca el error `TS2322`. Mobilewright 1.3.0 espera una expresión regular.

El comando `mobilewright devices` identifica el emulador Android con el ID `Pixel_7a` y el nombre visible `Pixel 7a`. La fixture obtiene el patrón mediante `deviceName.source`. Con un string, el patrón puede quedar indefinido y el dispositivo seleccionado podría ser otro si hay varios disponibles.

Para elegir un dispositivo concreto en local, Docker y Jenkins, se recomienda parametrizar el ID del proyecto Android.

```typescript
deviceId: process.env.ANDROID_DEVICE_ID ?? 'Pixel_7a',
```

Si se prefiere seleccionar por nombre, la alternativa comprobada en la copia temporal es `deviceName: /^Pixel 7a$/`. Debe verificarse el ID que devuelva Mobilewright dentro del contenedor antes de fijar su valor.

### 2.2. Tipado de vídeo

En [mobilewright.config.ts, línea 11](mobilewright.config.ts#L11), `video: 'retain-on-failure'` produce `TS2353`. El tipo `MobilewrightUseOptions` de la versión instalada omite la propiedad, aunque las fixtures de `@mobilewright/test` implementan grabación y adjuntos de vídeo.

Una solución local consiste en extender el tipo para describir la política de captura actual.

```typescript
import { defineConfig, type MobilewrightUseOptions } from 'mobilewright';

type CaptureOptions = MobilewrightUseOptions & {
    video: 'retain-on-failure';
};

const captureOptions: CaptureOptions = {
    video: 'retain-on-failure',
    screenshot: 'only-on-failure',
};

// Dentro de defineConfig, conservar las demás opciones y usar
// use: captureOptions,
```

Con esta variable y la expresión regular de la sección anterior, TypeScript finalizó sin errores y Mobilewright descubrió los 13 casos en una copia temporal. Para verificar el comportamiento en ejecución se necesita un fallo controlado que produzca tanto el vídeo como la captura. Evitar `any`, `@ts-ignore` y desactivar comprobaciones.

### 2.3. Workers y paralelismo

En [mobilewright.config.ts, línea 9](mobilewright.config.ts#L9), ambas ramas de `process.env.CI ? 1 : 1` devuelven el mismo valor. Simplificar a `workers: 1`.

Con un único AVD y un worker, `fullyParallel: true` no aporta concurrencia efectiva. Evaluar por separado si conviene desactivarlo, comprobando el aislamiento y la agrupación de los tests. Conservar inicialmente el timeout de 60 segundos y los reintentos actuales, uno en CI y dos en local.

### 2.4. Visibilidad posterior al login

En [01_login.ui.spec.ts, línea 107](tests/01_login.ui.spec.ts#L107), el paso describe la visibilidad de PRODUCTS y comprueba `toBeEnabled()`. Para verificar lo descrito interesa `toBeVisible()`.

Añadir una assertion cambia lo que permite aprobar el test. Tratar esta mejora como una decisión de cobertura separada del refactor. Conservar la comprobación actual mientras se valida la equivalencia.

### 2.5. Textos y metadatos

| Ubicación | Hallazgo |
| --- | --- |
| `01_login.ui.spec.ts:80` | Corregir `lick` por `Click` |
| `01_login.ui.spec.ts:127` | El paso menciona un logo y comprueba el contenedor de login |
| `03_cart.ui.spec.ts:15` | La descripción habla de un producto y se agregan seis |
| `03_cart.ui.spec.ts:51` | El título menciona el contador y el test compara el contenido del carrito |
| `03_cart.ui.spec.ts:65` | El paso menciona nombres y la comparación incluye precios |
| `mobilewright.config.ts` | Allure identifica el emulador Android como Simulator |

Corregir inicialmente pasos y descripciones. Conservar los nombres de los casos para proteger la continuidad del historial en Allure.

## 3. Optimización de locators

Priorizar etiquetas de accesibilidad estables, roles con nombre y búsquedas relativas a una tarjeta o fila. Reservar el texto para contenido funcional, los índices para elementos sin identificadores individuales y las coordenadas calculadas para gestos que las necesiten.

En Mobilewright 1.3.0, el motor nativo de consultas compara las etiquetas de manera exacta por defecto. Añadir `{ exact: true }` en todas las etiquetas aportaría poco. Antes de cambiar a `getByTestId()`, inspeccionar qué identificadores expone realmente la aplicación.

### AuthScreen y botones de navegación

Los campos de [AuthScreen](screens/auth/auth_screen.ts) ya utilizan roles con nombre. Revisar con Mobilewright Inspector si LOGIN, ADD TO CART, CHECKOUT, CONTINUE, FINISH, LOGOUT y BACK TO PRODUCTS exponen etiquetas de accesibilidad únicas. Un valor como `test-LOGIN` es una hipótesis que se debe comprobar en el árbol. Conservar el locator actual si ofrece mayor estabilidad.

### ProductListScreen

Mantener [productByName()](screens/product/plp_screen.ts#L22). Combina la etiqueta de título con el nombre exacto y filtra la tarjeta que lo contiene. Esta estrategia distingue productos incluso cuando comparten precio.

Tipar el resultado y reunir los locators de la tarjeta, incluido el control de arrastre, sin alterar las firmas públicas utilizadas en los specs.

```typescript
type ProductCard = {
    card: Locator;
    title: Locator;
    price: Locator;
    addToCartButton: Locator;
    dragHandle: Locator;
};
```

### ProductDetailScreen

En [pdp_screen.ts, líneas 14–22](screens/product/pdp_screen.ts#L14), el contenedor de detalle se resuelve por rol y por etiqueta. Reutilizar un único locator si ambos identifican el mismo nodo. Buscar identificadores independientes para el nombre y la descripción. Si la aplicación no los expone, mantener `nth(0)` y `nth(1)` encapsulados en la pantalla.

### CartScreen

En [cart_screen.ts](screens/cart/cart_screen.ts#L12) se desliza la primera fila y se busca el botón de eliminación en todo el carrito. Si aparecen varios botones, la acción podría ser ambigua. Asociar el botón con la fila deslizada cuando la jerarquía lo permita. Si el botón está fuera de la fila, verificar que solo el control revelado esté disponible.

## 4. Optimización del rendimiento

### 4.1. Línea base de Allure

La suma de duraciones fue de **184,48 segundos**. Esta medida corresponde a los casos registrados y excluye tiempos externos como la construcción de la imagen y el arranque del AVD.

| Escenario | Duración |
| --- | ---: |
| Username requerido | 1,78 s |
| Password requerido | 3,57 s |
| Credenciales inválidas | 4,93 s |
| Usuario bloqueado | 4,95 s |
| Login exitoso | 5,38 s |
| Logout | 4,89 s |
| Validación PLP | 7,78 s |
| Validación PDP | 16,70 s |
| Agregar desde PLP | 11,60 s |
| Agregar desde PDP | 32,13 s |
| Drag and drop | 37,43 s |
| Eliminar mediante swipe | 26,79 s |
| Checkout | 26,56 s |

| Suite | Tiempo acumulado |
| --- | ---: |
| Cart | 107,94 s |
| Checkout | 26,56 s |
| Login | 25,49 s |
| Products | 24,49 s |

Las cifras están redondeadas. Comenzar por el carrito, que concentra aproximadamente el 58,5 % de la duración acumulada.

### 4.2. Lectura del carrito

El paso que verifica los productos tras el arrastre consumió **21,57 s de 37,43 s**. [readProducts()](screens/cart/cart_screen.ts#L36) utiliza un `while (true)` y compara el último rectángulo visible junto con los productos serializados.

Variaciones de coordenadas pueden prolongar el bucle hasta el timeout. Un gesto sin movimiento puede provocar una salida prematura. La lógica de solapamiento depende del último producto leído y puede repetir u omitir registros. Además, [readVisibleProducts()](screens/cart/cart_screen.ts#L57) descarta filas cuando el número de textos difiere de dos o el precio aún no está visible.

Propuesta de refactor:

1. Verificar la posición inicial y esperar a que aparezcan las filas esperadas.
2. Leer cada grupo visible y minimizar consultas repetidas a la jerarquía.
3. Comparar el sufijo del grupo anterior con el prefijo del siguiente para reconocer solapamientos.
4. Conservar la multiplicidad de los productos. Un `Set` por nombre podría ocultar duplicados reales.
5. Confirmar el final del desplazamiento y distinguirlo de una lectura transitoria o un gesto fallido.
6. Limitar los desplazamientos y emitir un error con la última posición y los productos observados si se agota el límite.
7. Mantener la comparación de nombres, precios y cantidad sin depender del orden.

Probar la lógica de combinación con ventanas vacías, parciales, repetidas, solapadas y con productos de igual precio. Verificarla después sobre el AVD.

### 4.3. Inputs con doble interacción

En [AuthScreen](screens/auth/auth_screen.ts#L22) y [CheckoutScreen](screens/checkout/checkout_screen.ts#L21), cada campo recibe `tap()` y después `fill()`. En la implementación instalada, `fill()` llama internamente a `_tapAndFill()`, que enfoca el campo mediante otro tap.

Evaluar retirar el tap explícito en Username, Password, First Name, Last Name y Zip Code. Mantener `{ mask: true }` donde ya se utiliza. Comprobar foco, teclado, caracteres acentuados y navegación antes de aceptar el cambio.

### 4.4. Desplazamientos consecutivos en PLP

[addProductToCart()](screens/product/plp_screen.ts#L46) desplaza primero la tarjeta y luego el botón. Cada llamada a `scrollIntoViewIfNeeded()` consulta la jerarquía de la interfaz. Probar el desplazamiento directo al control final.

```typescript
const { addToCartButton } = this.productByName(name);
await addToCartButton.scrollIntoViewIfNeeded();
await addToCartButton.tap();
```

Medir la misma posibilidad con el control de arrastre. Validar los seis productos, incluidos los que empiezan fuera de pantalla.

### 4.5. Desplazamiento en PDP

[ProductDetailScreen.addProductToCart()](screens/product/pdp_screen.ts#L25) siempre desliza la pantalla antes de pulsar el botón. Evaluar `addToCartButton.scrollIntoViewIfNeeded()` seguido de `tap()` y comparar tiempos. Conservar los gestos reales de los escenarios que validan específicamente arrastrar y deslizar.

### 4.6. Checkout

| Paso | Duración |
| --- | ---: |
| Agregar cuatro productos | 5,72 s |
| Pulsar Checkout | 5,48 s |
| Completar formulario | 5,59 s |
| Pulsar Continue | 0,72 s |
| Pulsar Finish | 5,57 s |

Instrumentar la resolución de botones, los desplazamientos, la estabilización de la pantalla y el estado del teclado. Los tiempos cercanos a cinco segundos justifican una investigación, pero la causa sigue sin confirmarse.

## 5. Refactor de código y arquitectura

### Fixtures

Eliminar la redefinición de [screen](fixtures/base.ts#L19), que solo ejecuta `await use(screen)`. Mobilewright ya proporciona la fixture. Comprobar que siguen funcionando las capturas en fallos.

Evaluar dividir las fixtures en `base.ts` para construir los Screen Objects y `authenticated.ts` para autenticar antes de cada caso de Products, Cart y Checkout. Login seguirá usando la base. Mantener el alcance por test, el orden de preparación y los metadatos específicos de cada suite.

### Operaciones compartidas

Encapsular los bucles repetidos de incorporación de productos a través de PLP.

```typescript
async addProductsToCart(names: readonly string[]) {
    for (const name of names) {
        await this.addProductToCart(name);
    }
}
```

El escenario decide qué productos agregar. Conservar los seis productos en carrito y los cuatro primeros en checkout. Evitar `Promise.all()` para gestos sobre el mismo dispositivo.

### Contratos de datos

El tipado inferido desde JSON es suficiente para los datos actuales. Si se comparten más operaciones entre pantallas, declarar contratos explícitos.

```typescript
export interface Product {
    name: string;
    description: string;
    price: string;
}

export interface CartProduct {
    name: string;
    price: string;
}

export interface CheckoutUser {
    firstName: string;
    lastName: string;
    zip: string;
}
```

Mantener los precios como strings para las validaciones visuales y centralizar el prefijo de moneda si se repite en varios consumidores.

### Faker

En [utils/testdata.ts](utils/testdata.ts), admitir una semilla opcional mediante `FAKER_SEED`. Validar que sea un entero, inicializar Faker antes de generar datos y registrar la semilla utilizada en Allure cuando se configure. Mantener `fakerES_MX` y el comportamiento aleatorio por defecto.

## 6. Código muerto y dependencias

| Ubicación | Elemento | Acción propuesta |
| --- | --- | --- |
| `utils/keyboard.ts` | `hideKeyboard()` sin consumidores | Eliminar si sigue sin usarse |
| `fixtures/base.ts` | Redefinición de `screen` | Retirar la capa redundante |
| `screens/auth/auth_screen.ts` | `this.screen` almacenado sin lecturas | Retirar si no hay consumidores externos |
| `screens/menu/settings_screen.ts` | `this.screen` almacenado sin lecturas | Retirar bajo la misma condición |
| `mobilewright.config.ts` | Ternario de workers | Simplificar |
| `package.json` | `main` apunta a un `index.ts` inexistente | Eliminar la entrada |

### Dependencias directas instaladas

| Paquete | Versión | Uso |
| --- | --- | --- |
| `@faker-js/faker` | 10.6.0 | Datos de checkout |
| `@mobilewright/test` | 1.3.0 | Tests, fixtures y assertions |
| `@types/node` | 24.19.5 | Tipos de Node.js |
| `allure` | 3.34.1 | CLI de reportes |
| `allure-js-commons` | 3.16.0 | Metadatos |
| `allure-playwright` | 3.16.0 | Reporter |
| `mobilewright` | 1.3.0 | Configuración y CLI |
| `typescript` | 7.1.2 | Verificación estática |

**Conservar las ocho dependencias directas.** Los Screen Objects importan `@mobilewright/core` de forma transitiva. La versión instalada de `mobilewright` reexporta ambos tipos, lo que permite evitar una dependencia implícita.

```typescript
import type { Locator, Screen } from 'mobilewright';
```

### package.json

Proponer `private: true`, documentar la versión compatible de Node.js y conservar los comandos existentes. npm ya incorpora los binarios locales al PATH de sus scripts. Los comandos nuevos dependen de las herramientas propuestas en las secciones siguientes.

```json
{
    "scripts": {
        "test:android": "mobilewright test --project=android",
        "test:list": "mobilewright test --project=android --list",
        "test:report": "allure generate ./allure-results",
        "report:open": "allure open ./allure-report",
        "typecheck": "tsc --noEmit",
        "lint": "eslint .",
        "lint:fix": "eslint . --fix",
        "format": "prettier --write .",
        "format:check": "prettier --check .",
        "quality": "npm run typecheck && npm run lint && npm run format:check",
        "docker:build": "docker compose build",
        "docker:test": "docker compose run --rm android",
        "docker:down": "docker compose down --remove-orphans"
    }
}
```

Separar los resultados por ejecución para evitar mezclar reportes. Limitar la limpieza a los directorios generados por el build correspondiente.

## 7. Configuración de TypeScript

Conservar `strict` y `noEmit`. Los módulos importados desde los tests ya entran en la compilación. Ampliar `include` permite revisar también archivos desconectados, como la utilidad del teclado.

```json
{
    "compilerOptions": {
        "target": "es2022",
        "module": "preserve",
        "moduleResolution": "bundler",
        "types": ["node"],
        "strict": true,
        "noEmit": true,
        "skipLibCheck": true,
        "resolveJsonModule": true,
        "noUnusedLocals": true,
        "noUnusedParameters": true,
        "noImplicitReturns": true,
        "noFallthroughCasesInSwitch": true,
        "forceConsistentCasingInFileNames": true
    },
    "include": [
        "mobilewright.config.ts",
        "tests/**/*.ts",
        "screens/**/*.ts",
        "fixtures/**/*.ts",
        "utils/**/*.ts",
        "types/**/*.ts"
    ],
    "exclude": ["node_modules", "allure-results", "allure-report", "test-results"]
}
```

## 8. ESLint

Adoptar Flat Config en `eslint.config.mjs`. Comprobar primero qué versiones son compatibles con TypeScript 7.1.2 y Node.js 24. Conservar el archivo de bloqueo de npm actualizado.

```bash
npm install -D eslint @eslint/js typescript-eslint eslint-config-prettier
```

Configurar el análisis con tipos mediante [projectService de typescript-eslint](https://typescript-eslint.io/getting-started/typed-linting/). Excluir informes, resultados, dependencias y artefactos generados.

| Regla | Propósito |
| --- | --- |
| `@typescript-eslint/no-unused-vars` | Detectar variables e imports sin uso |
| `@typescript-eslint/no-floating-promises` | Detectar promesas sin gestionar |
| `@typescript-eslint/no-misused-promises` | Evitar promesas en contextos incorrectos |
| `@typescript-eslint/consistent-type-imports` | Uniformar imports de tipos |
| `@typescript-eslint/no-explicit-any` | Proteger el tipado |
| `@typescript-eslint/no-unnecessary-condition` | Detectar condiciones redundantes |
| `@typescript-eslint/await-thenable` | Detectar usos incorrectos de await |
| `eqeqeq` | Exigir comparaciones estrictas |
| `prefer-const` | Evitar reasignaciones innecesarias |
| `no-debugger` | Evitar instrucciones de depuración accidentales |

Priorizar las reglas de promesas por el impacto que tiene un `await` omitido en la sincronización del dispositivo. Evaluar `eslint-plugin-playwright` solo después de comprobar que reconoce las fixtures e imports de Mobilewright.

## 9. Prettier

Instalar con `npm install -D prettier`. Mantener el estilo predominante en el código y aplicar el formateo en un cambio independiente para facilitar la revisión.

### .prettierrc.json

```json
{
    "semi": true,
    "singleQuote": true,
    "trailingComma": "all",
    "printWidth": 120,
    "tabWidth": 4,
    "useTabs": false,
    "arrowParens": "always",
    "endOfLine": "lf",
    "bracketSpacing": true
}
```

### .prettierignore

```text
node_modules/
allure-results/
allure-report/
test-results/
mobilewright-report/
coverage/
apps/
package-lock.json
```

Usar `eslint-config-prettier` para desactivar reglas de estilo incompatibles según la [guía de integración de Prettier](https://prettier.io/docs/integrating-with-linters). Complementar con `.editorconfig` para unificar el formato en los editores.

## 10. Docker con el AVD dentro del contenedor

### 10.1. Arquitectura

Docker debe crear y ejecutar su propio AVD. Para un dispositivo y un worker, reunir el emulador, ADB y Mobilewright en el mismo contenedor simplifica la comunicación. La visualización de Allure puede residir en otro servicio.

```text
Host Linux o agente Jenkins
└── /dev/kvm
    └── Contenedor Android
        ├── Node.js 24, Java y Android SDK
        ├── Android Emulator
        │   └── Pixel_7a con Swag Labs
        ├── ADB y Mobilewright
        └── Resultados persistentes en el host
            ├── allure-results/
            ├── test-results/
            └── logs/
```

### 10.2. Entorno actual

| Propiedad | Valor observado |
| --- | --- |
| AVD | Pixel_7a |
| Arquitectura | x86_64 |
| Imagen | android-37.0 / google_apis_playstore |
| Resolución | 1080 × 2400 |
| Densidad | 420 dpi |
| Aceleración | El host dispone de `/dev/kvm` |

El APK contiene bibliotecas para arm64-v8a, armeabi-v7a, x86 y x86_64. Comprobar en `sdkmanager` la disponibilidad exacta de la imagen actual. Reproducir la resolución y densidad para reducir diferencias en el número de filas visibles y en los gestos.

### 10.3. Construcción y arranque

1. Fijar versiones compatibles de Linux, Node.js 24, Java y Android Command-line Tools.
2. Instalar dependencias del emulador, Platform Tools, Emulator y la imagen Android.
3. Configurar `ANDROID_HOME` y `PATH`, y crear el AVD con `avdmanager`.
4. Ejecutar `npm ci` con el lockfile y copiar el proyecto y el APK.
5. Arrancar el emulador mediante el entrypoint y comprobar su disponibilidad antes de lanzar los tests.
6. Conservar resultados y logs, propagar el código de salida y detener el emulador al finalizar.

Comando inicial sujeto a validación con la versión instalada del emulador:

```bash
emulator -avd Pixel_7a \
    -no-window \
    -no-audio \
    -no-boot-anim \
    -no-snapshot \
    -gpu software \
    -accel on
```

El AVD sigue renderizando la interfaz aunque no abra una ventana. Evitar un retraso fijo de arranque. Establecer un timeout global que cubra `adb wait-for-device`, comprobar que `adb shell getprop sys.boot_completed` devuelva `1`, verificar el Package Manager y confirmar el dispositivo con `mobilewright devices`. Si el emulador termina antes de tiempo, guardar logs y fallar de inmediato.

### 10.4. Docker Compose

Borrador de `docker-compose.yml`:

```yaml
services:
    android:
        build:
            context: .
            dockerfile: docker/android/Dockerfile
        devices:
            - /dev/kvm:/dev/kvm
        shm_size: '2gb'
        environment:
            CI: 'true'
            ANDROID_DEVICE_ID: Pixel_7a
        volumes:
            - ./allure-results:/app/allure-results
            - ./test-results:/app/test-results
            - ./logs:/app/logs
        init: true
```

Configurar los permisos del usuario del contenedor para KVM y los volúmenes. Evitar privilegios globales. En un agente virtualizado, comprobar la virtualización anidada. Verificar también que `CI=true` active deliberadamente la política de reintentos de CI.

Referencias de infraestructura: [aceleración del emulador Android](https://developer.android.com/studio/run/emulator-acceleration) y [ejemplos de contenedores Android de Google](https://github.com/google/android-emulator-container-scripts).

### 10.5. Dimensionamiento inicial

| Recurso | Punto de partida | Margen recomendado |
| --- | ---: | ---: |
| CPU | 4 núcleos | 8 núcleos |
| RAM del host | 8 GB | 16 GB |
| RAM del AVD | 2 GB | 4 GB |
| Almacenamiento disponible | 20 GB | 40 GB |

Son estimaciones para medir en el entorno real. La arquitectura propuesta requiere acceso funcional a KVM desde el contenedor.

## 11. Jenkins mediante Jenkinsfile

Versionar un pipeline declarativo en la raíz del proyecto. Seleccionar un agente Linux con Docker, Compose y KVM. Una etiqueta propuesta es `linux-android-kvm`.

| Etapa | Responsabilidad |
| --- | --- |
| Checkout | Obtener el commit que se probará |
| Validate Environment | Verificar Docker, Compose, permisos y KVM |
| Install Dependencies | Ejecutar `npm ci` en el entorno de calidad |
| Quality Checks | Ejecutar TypeScript, ESLint y Prettier en paralelo |
| Build Docker Image | Construir o reutilizar la imagen Android |
| Android Tests | Iniciar el AVD y ejecutar los 13 casos |
| Allure Report | Generar el HTML desde los resultados del build |
| Publish Artifacts | Publicar reportes, evidencias y logs |
| Cleanup | Liberar recursos temporales de ese build |

Opciones iniciales ajustables según la capacidad y las políticas de Jenkins:

```groovy
options {
    timestamps()
    disableConcurrentBuilds()
    timeout(time: 45, unit: 'MINUTES')
    buildDiscarder(logRotator(numToKeepStr: '20'))
}
```

### Gestión de fallos

Usar `post { always { ... } }` para publicar las evidencias disponibles y `cleanup` para liberar recursos. Ver la [sintaxis de Jenkins Declarative Pipeline](https://www.jenkins.io/doc/book/pipeline/syntax/).

| Resultado | Acción |
| --- | --- |
| Tests aprobados | Publicar el reporte y finalizar correctamente |
| Tests fallidos | Publicar evidencias y mantener el fallo del build |
| Error de compilación | Detener las etapas dependientes |
| Fallo de arranque del AVD | Guardar logs y señalar un fallo de infraestructura |
| Cancelación | Detener el emulador y liberar recursos |
| Error al generar Allure | Conservar resultados originales e informar del problema |

Evitar `npm run test:android || true`, que oculta el código de salida. Aislar los directorios por build y conservar `allure-results/`, `allure-report/`, `test-results/` y `logs/`. Comprobar la compatibilidad de Allure 3 con Jenkins. Una opción es generar el HTML con el CLI instalado y publicarlo mediante HTML Publisher.

## 12. Mejoras en Allure

Conservar `owner`, `tags`, `severity`, `description` y los pasos de cada escenario. Centralizar los metadatos que sean realmente comunes.

- Registrar el AVD, la versión de Android y la versión del APK utilizados.
- Vincular el número del build y el commit de Git al informe.
- Registrar la semilla de Faker si se ha configurado.
- Mantener historial entre ejecuciones y distinguir fallos funcionales de infraestructura.
- Evaluar `viewTree: 'on-failure'` para diagnosticar locators. Revisar la exposición de datos sensibles en árboles, capturas, vídeos y logs antes de publicar.
- Provocar un fallo controlado fuera de la suite permanente para verificar la captura de evidencias y el estado final del pipeline.

## 13. Estructura propuesta

```text
mobilewright_automation/
├── apps/android-saucelabs.apk
├── data/
│   ├── products.json
│   └── users.json
├── docker/
│   ├── android/
│   │   ├── Dockerfile
│   │   ├── entrypoint.sh
│   │   ├── create-avd.sh
│   │   ├── start-emulator.sh
│   │   └── wait-for-emulator.sh
│   └── allure/Dockerfile
├── fixtures/
│   ├── base.ts
│   └── authenticated.ts
├── screens/
│   ├── auth/auth_screen.ts
│   ├── cart/cart_screen.ts
│   ├── checkout/checkout_screen.ts
│   ├── menu/settings_screen.ts
│   └── product/
│       ├── pdp_screen.ts
│       └── plp_screen.ts
├── tests/
│   ├── 01_login.ui.spec.ts
│   ├── 02_products.ui.spec.ts
│   ├── 03_cart.ui.spec.ts
│   └── 04_checkout.ui.spec.ts
├── types/
│   ├── product.ts
│   └── user.ts
├── utils/
│   ├── testdata.ts
│   ├── gestures.ts
│   └── price.ts
├── .dockerignore
├── .editorconfig
├── .env.example
├── .gitignore
├── .prettierignore
├── .prettierrc.json
├── analisis.md
├── docker-compose.yml
├── eslint.config.mjs
├── Jenkinsfile
├── mobilewright.config.ts
├── package-lock.json
├── package.json
├── README.md
└── tsconfig.json
```

Crear `gestures.ts` y `price.ts` si hay suficiente lógica compartida. El Dockerfile de Allure depende de la decisión de servir el reporte en un contenedor separado. La arquitectura actual permite prescindir de una clase BaseScreen y de capas adicionales de servicios.

## 14. README.md

Seguir el [README de playwright_automation](https://github.com/JonanXavi/playwright_automation/blob/main/README.md?plain=1). Mantener el inglés, los badges, emojis, separadores, tablas, alertas de GitHub, bloques de código y el orden de las 16 secciones principales.

Título propuesto: **Mobilewright Android E2E Automation Framework**. Incluir badges de Node.js, Mobilewright, TypeScript, Android, Jenkins, Docker, Allure, ESLint, Prettier y E2E Testing con versiones y capacidades verificadas.

| Sección | Contenido previsto |
| --- | --- |
| 🎯 Why this project matters | Objetivo y capacidades demostradas |
| ⭐ Key Features | Automatización móvil, gestos, evidencias e integración continua |
| 🏭 Architecture | Capas, responsabilidades y Design Principles |
| 📋 Requirements | Local Execution, Docker Execution y Jenkins Execution |
| ⚙️ Installation | Clonación, dependencias y preparación inicial |
| 🌎 Environment Configuration | Android SDK Configuration, Android Virtual Device, Environment Variables y Device Verification |
| 🧪 Test Coverage | Authentication, Products, Shopping Cart y Checkout |
| 🚀 Running Tests | Android, suites concretas, tags y listado de casos |
| 🐳 Docker Execution | Construcción, verificación, ejecución, generación de Allure, servidor, parada y One Command Execution |
| 📊 Reporting (Allure) | Generate Report, View Allure Report e Includes |
| 🔁 CI/CD (Jenkins) | Jenkins Requirements, Pipeline Configuration, Pipeline Stages y Build Artifacts |
| 🌍 Live Report | Enlace cuando exista una publicación accesible |
| 📂 Project Structure | Árbol de archivos implementados |
| 🧹 Code Quality & Formatting | ESLint, Prettier y TypeScript |
| Author | Datos de autoría del proyecto |
| 🔗 Links | Repositorio, herramientas y documentación |

Adaptar las subsecciones web y API a los flujos móviles y sustituir GitHub Actions por Jenkins. Documentar únicamente comandos comprobados y funciones disponibles.

## 15. Comportamiento que se debe conservar

- Los 13 escenarios en los cuatro specs y sus nombres durante el refactor.
- Los seis productos del catálogo y los cuatro primeros en checkout.
- La separación entre PLP y PDP, los Screen Objects y las fixtures.
- Los archivos JSON y la generación aleatoria de datos mediante Faker por defecto.
- Los pasos, severidades y metadatos funcionales de Allure.
- El login escribiendo credenciales y el acceso rápido mediante `standard_user`.
- Los gestos reales de arrastre al carrito y de eliminación mediante swipe.
- La comparación de los productos y precios con su multiplicidad, independientemente del orden.
- Las capturas y vídeos de fallos, el aislamiento por test y un worker por AVD.

Conservar el literal `THANK YOU FOR YOU ORDER` de [CheckoutScreen](screens/checkout/checkout_screen.ts#L18). Aunque parezca una errata, el caso registrado aprobó con ese texto. Comprobar la interfaz antes de cambiarlo.

## 16. Plan de implementación

| Fase | Actividad | Prioridad | Estimación |
| --- | --- | --- | ---: |
| 1 | Línea base y corrección de configuración | Alta | 1–2 h |
| 2 | Limpieza de código y revisión de dependencias | Media | 1–2 h |
| 3 | ESLint, Prettier y TypeScript | Alta | 2–3 h |
| 4 | Refactor de Screen Objects y locators | Alta | 3–5 h |
| 5 | Carrito, fixtures y rendimiento | Alta | 4–6 h |
| 6 | Docker con Android AVD | Alta | 6–10 h |
| 7 | Jenkins y reporting | Alta | 4–6 h |
| 8 | README y validación integral | Media | 2–4 h |
| | **Total estimado** | | **23–38 h** |

El esfuerzo depende especialmente de la disponibilidad de la imagen Android, KVM y el agente Jenkins. Aplicar cada cambio funcional por separado, ejecutar los casos afectados y volver a validar la suite completa antes de consolidarlo.

## 17. Criterios de aceptación

### Funcionalidad

- [ ] Mobilewright descubre exactamente los 13 casos originales.
- [ ] Los 13 pasan en local, en Docker y mediante Jenkins.
- [ ] Los casos funcionan de forma individual y como suite, sin depender del anterior.
- [ ] Se conservan los datos, gestos, validaciones y flujos de autenticación.
- [ ] Los cambios de locators se validaron con el árbol real de accesibilidad y todos los productos.

### Calidad

- [ ] TypeScript finaliza sin errores.
- [ ] ESLint finaliza sin errores ni advertencias pendientes.
- [ ] Prettier acepta los archivos aplicables.
- [ ] Se revisaron imports, utilidades sin consumidores y dependencias directas.
- [ ] Los bucles de interacción tienen límites y errores descriptivos.
- [ ] La sincronización se basa en el estado observable del dispositivo.

### Infraestructura

- [ ] Docker crea su propio AVD y ejecuta Android sin ventana ni dependencia de Android Studio en el host.
- [ ] El emulador utiliza aceleración KVM desde el contenedor.
- [ ] La espera de arranque tiene timeout y guarda logs ante fallos.
- [ ] Jenkins conserva los códigos de salida y las evidencias aun cuando fallen los tests.
- [ ] Se generan los reportes y se verifican capturas y vídeos con un fallo controlado.
- [ ] Se liberan los contenedores y recursos temporales al finalizar.

### Rendimiento

- [ ] Ejecutar al menos cinco ciclos previos y cinco posteriores en el mismo entorno.
- [ ] Comparar la mediana total, la duración por escenario, los reintentos y los fallos intermitentes.
- [ ] Medir la lectura del carrito y el consumo de recursos del emulador.
- [ ] Registrar por separado el arranque del AVD y la ejecución de los tests.

El objetivo exploratorio es reducir el tiempo acumulado entre un 15 % y un 25 % sin perder cobertura. La mejora sigue pendiente de medición.

## 18. Mejoras para una segunda iteración

| Mejora | Beneficio |
| --- | --- |
| Knip | Detectar archivos, exports y dependencias sin uso |
| Dependabot | Revisar actualizaciones controladas de dependencias |
| Verificación SHA-256 del APK | Identificar el artefacto probado y verificar su integridad |
| Tags adicionales | Seleccionar por funcionalidad y criticidad |
| Allure History | Seguir regresiones y estabilidad entre ejecuciones |
| Parametrización del AVD | Probar otros dispositivos |
| Matriz de versiones Android | Ampliar compatibilidad |
| Caché de imágenes Docker | Reducir tiempos de construcción |
| Análisis de intermitencia | Identificar escenarios que pasan solo al reintentar |

## Conclusión

La primera intervención debería corregir el tipado y asegurar la selección del emulador. El mayor potencial de optimización medido está en la lectura del carrito. Después de estabilizar las interacciones y automatizar los controles de calidad, Docker permitirá reproducir el entorno con su propio AVD y Jenkins podrá ejecutar la suite y conservar sus evidencias. El README documentará el flujo una vez verificado.
