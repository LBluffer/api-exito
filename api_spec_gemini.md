# Especificación de API para Gemini

## Análisis: La Mejor Forma de Considerar Specs para Gemini
Para que un LLM como Gemini entienda y consuma una API de forma óptima sin alucinar parámetros o endpoints, la especificación debe cumplir con los siguientes principios:

1. **Estructura Estándar y Concisa:** Utilizar formatos que la IA conoce profundamente como Markdown estructurado, OpenAPI/Swagger simplificado o JSON Schema.
2. **Ejemplos Reales (I/O):** Proveer ejemplos exactos en JSON del `Body` que se envía y del `Response` que se recibe. Esto ancla al modelo a la realidad del tipado.
3. **Reglas de Autenticación Claras:** Indicar explícitamente en cada endpoint si requiere token y cómo enviarlo (ej. `Authorization: Bearer <token>`).
4. **Tipado Estricto de Datos:** Especificar claramente los tipos primitivos (string, boolean, number) y los valores permitidos (Enums) para campos críticos (ej. `complexity: LOW | MEDIUM | HIGH`).
5. **Contexto de Negocio:** Una breve línea por endpoint explicando *para qué* sirve dentro del flujo de la aplicación (ej. "La acción rápida de completar tarea es ideal para checkboxes del UI").

---

## Especificación Técnica (Optimizada para IA)

**Base URL:** `http://localhost:3000/api`
**Autenticación Global:** JWT Token en Header (`Authorization: Bearer <token>`)

### 1. Módulo de Autenticación (`/auth`)

#### `POST /auth/register`
Crea un usuario y su cuenta base en el sistema.
- **Requiere Auth:** NO
- **Body Request:**
  ```json
  {
    "name": "string (Requerido)",
    "email": "string (Requerido, formato email)",
    "password": "string (Requerido, min 6 caracteres)"
  }
  ```

#### `POST /auth/login`
Autentica al usuario y devuelve credenciales de sesión.
- **Requiere Auth:** NO
- **Body Request:**
  ```json
  {
    "email": "string",
    "password": "string"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "user": { "id": "uuid", "email": "string", "name": "string" },
      "accessToken": "jwt_string",
      "refreshToken": "jwt_string"
    }
  }
  ```

#### `POST /auth/recover-password`
Genera un PIN/Token de recuperación de 4 dígitos (forma simple).
- **Requiere Auth:** NO
- **Body Request:**
  ```json
  {
    "email": "string (Requerido)"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "resetToken": "string (PIN de 4 dígitos)"
    }
  }
  ```

#### `POST /auth/reset-password`
Restablece la contraseña utilizando el PIN generado en `recover-password`.
- **Requiere Auth:** NO
- **Body Request:**
  ```json
  {
    "email": "string (Requerido)",
    "token": "string (PIN de 4 dígitos, Requerido)",
    "newPassword": "string (Requerido, min 6 caracteres)"
  }
  ```
- **Response (200 OK):** `success: true`

### 2. Módulo Dashboard (`/dashboard`)

#### `GET /dashboard/summary`
Retorna métricas consolidadas y próximas tareas a vencer.
- **Requiere Auth:** SI
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "pendingCount": "number",
      "completedCount": "number",
      "upcomingTasks": [
        { "id": "uuid", "title": "string", "dueDate": "ISO8601_Date" }
      ]
    }
  }
  ```

### 3. Módulo de Tareas (`/tasks`)

#### `GET /tasks`
Obtiene la lista de todas las tareas del usuario logueado.
- **Requiere Auth:** SI
- **Response:** Array de objetos de Tarea.

#### `POST /tasks`
Crea una nueva tarea.
- **Requiere Auth:** SI
- **Body Request:**
  ```json
  {
    "title": "string (Requerido)",
    "description": "string (Opcional)",
    "dueDate": "ISO8601_Date (Opcional)",
    "complexity": "enum: LOW | MEDIUM | HIGH (Opcional, por defecto LOW)"
  }
  ```

#### `PUT /tasks/:id`
Actualiza campos específicos de una tarea existente (Actualización parcial).
- **Requiere Auth:** SI
- **Body Request:** Cualquier combinación de campos de la tarea (title, description, status, etc).

#### `PATCH /tasks/:id/complete`
(Acción Rápida) Marca una tarea directamente como `COMPLETED` sin enviar el resto del objeto.
- **Requiere Auth:** SI
