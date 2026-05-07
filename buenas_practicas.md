# Reglas y Buenas Prácticas (Node.js API Backend)

Este documento define las reglas de negocio, estándares de codificación y arquitectura que tanto el equipo como la IA (Gemini) deben seguir estrictamente al desarrollar o modificar este proyecto.

## 🏗️ 1. Arquitectura en Capas
El proyecto utiliza estrictamente una arquitectura de software dividida en capas para separar responsabilidades. **Confirmado: Sí se está utilizando.**

- **Rutas (`/routes`):** Únicamente definen los endpoints (URIs), los verbos HTTP, y asignan los middlewares (validación, autenticación) antes de pasar el control al controlador. No contienen lógica de negocio.
- **Controladores (`/controllers`):** Actúan como puente. Reciben los objetos `req` y `res`, extraen los parámetros/cuerpo, llaman al servicio correspondiente, y manejan la respuesta HTTP (ej. códigos 200, 201, 400).
- **Servicios (`/services`):** Contienen toda la **lógica de negocio**. Interactúan directamente con la base de datos (mediante consultas SQL/pool). No deben conocer ni interactuar con los objetos `req` o `res`.

*Regla:* Nunca escribir consultas a base de datos dentro de un controlador o una ruta.

## 🛡️ 2. Validación de Datos
Es imperativo validar todos los datos de entrada antes de que lleguen a los controladores. **Confirmado: Sí se está utilizando (mediante `express-validator`).**

- Aunque existen librerías como Joi o Zod, este proyecto ya tiene implementado y estandarizado el uso de **`express-validator`**.
- **Regla:** Cualquier nuevo endpoint que reciba datos por el Body, Params o Query, debe tener su array de validadores definidos en `/validators` y ser procesado por el middleware `validate` (`/middlewares/validate.middleware.js`).

## 🚨 3. Gestión de Errores Centralizada
Los errores no deben romper la aplicación ni devolver stack traces al cliente en producción. **Confirmado: Sí se está utilizando.**

- El proyecto cuenta con un middleware de error central (`/middlewares/error.middleware.js`).
- **Regla en Controladores:** Todo el código asíncrono en los controladores debe estar envuelto en un bloque `try/catch`. En el `catch`, se debe pasar el error a `next(error)` para que el manejador central lo procese de manera uniforme, o atrapar errores específicos y devolver un `errorResponse` estructurado.
- **Regla en Servicios:** Los servicios deben lanzar excepciones nativas de JavaScript (ej. `throw new Error('User not found')`) en lugar de devolver respuestas HTTP.

## 🔐 4. Autenticación y Seguridad (JWT)
Los endpoints privados deben estar protegidos. **Confirmado: Sí se está utilizando.**

- Se implementa JSON Web Tokens (JWT) para mantener el estado de la sesión sin estado (stateless).
- **Regla:** Utilizar el middleware de autenticación (`/middlewares/auth.middleware.js`) en las rutas protegidas.
- **Acceso:** Este middleware inyectará el payload del token decodificado (ej. `userId` y `role`) dentro del objeto `req.user`, para que los controladores y servicios puedan identificar de forma segura qué usuario está haciendo la solicitud.

## 📝 5. Registro de Logs y Transacciones (Winston)
Se debe mantener un registro (log) de las operaciones del sistema, prestando especial atención a los errores y casos no exitosos. **Confirmado: Sí se está utilizando (mediante Winston).**

- **Regla de Errores:** Todos los errores no controlados, o los casos de fallo (ej. transacciones rechazadas, excepciones en base de datos) deben ser registrados utilizando el logger configurado (`src/utils/logger.js`). El middleware de errores central debe capturar y loguear automáticamente cada error antes de responder al cliente.
- **Regla de Auditoría:** Para operaciones críticas, se recomienda dejar un log de nivel `info` indicando que la operación fue exitosa, pero los errores siempre deben loguearse a nivel `error` incluyendo el stack trace si aplica.

---

### 📝 Resumen del Flujo de Trabajo
Cuando se solicite a Gemini crear un nuevo módulo (ej. Entidad "Proyecto"):
1. Crear el validador en `validators/proyecto.validator.js`.
2. Crear el servicio en `services/proyecto.service.js` (Lógica SQL).
3. Crear el controlador en `controllers/proyecto.controller.js` (Manejo HTTP).
4. Crear y exportar las rutas en `routes/proyecto.routes.js` (Usando middleware auth y validate).
5. Registrar las rutas en `routes/index.js`.
