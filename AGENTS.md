# Guía del proyecto Mobilewright

## Contexto

El equipo de QA utiliza este proyecto para automatizar pruebas E2E de Swag Labs Mobile App en Android. El objetivo es mejorar la estabilidad, el rendimiento y la facilidad de mantenimiento mediante cambios incrementales.

La cobertura de referencia incluye 13 escenarios distribuidos en cuatro archivos de `tests/`. Hay seis de autenticación, dos de productos, cuatro de carrito y uno de compra.

## Stack

- **Actual** — Node.js, npm, TypeScript, Mobilewright, Faker y Allure. Consulta `package.json` y `package-lock.json` para conocer las versiones del proyecto.
- **Entorno local de referencia** — Emulador Android Pixel 7a y aplicación `apps/android-saucelabs.apk`. La configuración está en `mobilewright.config.ts`.
- **Previsto** — ESLint y Prettier para los controles de calidad, Docker con su propio dispositivo virtual Android (AVD) y Jenkins para la integración continua.

## Pautas para el refactor

- Mantén los escenarios en `tests/`, las interacciones de pantalla en `screens/`, la preparación de cada prueba en `fixtures/` y los datos de referencia en `data/`.
- Conserva los nombres de los escenarios y sus metadatos de Allure para mantener el historial. Documenta por separado cualquier cambio de cobertura.
- Mantén las pruebas independientes, con un solo worker por dispositivo. Conserva tanto el ingreso manual de credenciales como el acceso rápido con `standard_user`.
- Conserva los seis productos del catálogo en las pruebas de carrito y los cuatro primeros en la compra. Mantén la generación aleatoria de datos con Faker por defecto.
- Usa gestos reales para arrastrar y eliminar productos. Al comparar el contenido del carrito, verifica nombres, precios y cantidades sin depender del orden.
- Conserva las capturas y los vídeos de fallos. Comprueba que los pasos del reporte describan lo que realmente valida cada prueba.

## Verificación

Tras cada cambio funcional, ejecuta los escenarios afectados y luego la suite completa en un dispositivo Android disponible. Distingue en el informe de trabajo las pruebas descubiertas de las que se ejecutaron.

| Comando | Propósito |
| --- | --- |
| `npm ci` | Instalar las dependencias del archivo de bloqueo |
| `npm run test:android -- --list` | Enumerar los escenarios sin ejecutarlos |
| `npm run test:android -- tests/01_login.ui.spec.ts` | Ejecutar la suite de autenticación |
| `npm run test:android` | Ejecutar la suite completa de Android |
| `npm run test:report` | Generar el reporte de Allure |
| `npm run report:open` | Abrir el reporte generado |

Cuando estén disponibles en la copia local, consulta `backlog.md` para el alcance aprobado y `analisis.md` para los hallazgos y las mediciones de referencia.
