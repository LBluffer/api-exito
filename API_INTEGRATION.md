# Guía de Integración API - Proyecto Éxito

Este documento contiene todos los endpoints disponibles en el backend (`api-exito`) con ejemplos prácticos en `curl`, headers necesarios y estructura del body. Está diseñado para facilitar la integración rápida desde cualquier proyecto Frontend (Angular, React, Vue, etc.).

---

## 🛠️ Configuración General

- **Base URL:** `http://localhost:3000/api`
- **Content-Type:** `application/json`
- **Autenticación:** La mayoría de los endpoints requieren enviar el token JWT en el header:
  `Authorization: Bearer <tu_token_aqui>`

---

## 🔐 1. Autenticación (Auth)

### 1.1 Registrar Usuario
Crea un nuevo usuario en la base de datos (y genera su cuenta personal automáticamente).

**Endpoint:** `POST /auth/register`

**Ejemplo cURL:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
-H "Content-Type: application/json" \
-d '{
  "name": "Juan Perez",
  "email": "juan@example.com",
  "password": "miPasswordSeguro123"
}'
```

---

### 1.2 Iniciar Sesión (Login)
Autentica al usuario y devuelve el Token JWT necesario para todas las demás peticiones.

**Endpoint:** `POST /auth/login`

**Ejemplo cURL:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
-H "Content-Type: application/json" \
-d '{
  "email": "juan@example.com",
  "password": "miPasswordSeguro123"
}'
```
**Respuesta esperada:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { "id": "...", "email": "juan@example.com", "name": "Juan Perez" },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR...",
    "refreshToken": "..."
  }
}
```
*(Guarda el `accessToken` en el LocalStorage o en el estado de tu Frontend para usarlo en los siguientes llamados).*

---

### 1.3 Recuperar Contraseña
Genera un PIN de recuperación de 4 dígitos para restablecer la contraseña. (En esta versión simplificada, el PIN se devuelve directamente en la respuesta).

**Endpoint:** `POST /auth/recover-password`

**Ejemplo cURL:**
```bash
curl -X POST http://localhost:3000/api/auth/recover-password \
-H "Content-Type: application/json" \
-d '{
  "email": "juan@example.com"
}'
```
**Respuesta esperada:**
```json
{
  "success": true,
  "message": "Recovery token generated successfully",
  "data": {
    "resetToken": "4921"
  }
}
```

---

### 1.4 Restablecer Contraseña
Permite cambiar la contraseña utilizando el PIN de recuperación de 4 dígitos generado previamente.

**Endpoint:** `POST /auth/reset-password`

**Ejemplo cURL:**
```bash
curl -X POST http://localhost:3000/api/auth/reset-password \
-H "Content-Type: application/json" \
-d '{
  "email": "juan@example.com",
  "token": "4921",
  "newPassword": "miNuevoPassword456"
}'
```
**Respuesta esperada:**
```json
{
  "success": true,
  "message": "Password reset successfully",
  "data": null
}
```

---

## 📊 2. Dashboard

### 2.1 Resumen del Dashboard
Obtiene de forma optimizada la cantidad de tareas pendientes, completadas y las próximas 5 tareas a vencer.

**Endpoint:** `GET /dashboard/summary`
**Headers Requeridos:** `Authorization: Bearer <token>`

**Ejemplo cURL:**
```bash
curl -X GET http://localhost:3000/api/dashboard/summary \
-H "Authorization: Bearer TU_ACCESS_TOKEN_AQUI"
```

**Respuesta esperada:**
```json
{
  "success": true,
  "message": "Dashboard summary retrieved successfully",
  "data": {
    "pendingCount": 4,
    "completedCount": 12,
    "upcomingTasks": [
      {
        "id": "uuid-tarea-1",
        "title": "Terminar reporte",
        "dueDate": "2026-05-01T12:00:00Z"
      }
    ]
  }
}
```

---

## ✅ 3. Gestión de Tareas (Tasks)

### 3.1 Listar Todas las Tareas
Obtiene todas las tareas asociadas al usuario logueado.

**Endpoint:** `GET /tasks`
**Headers Requeridos:** `Authorization: Bearer <token>`

**Ejemplo cURL:**
```bash
curl -X GET http://localhost:3000/api/tasks \
-H "Authorization: Bearer TU_ACCESS_TOKEN_AQUI"
```

---

### 3.2 Obtener Tarea Específica
Obtiene los detalles de una única tarea mediante su ID.

**Endpoint:** `GET /tasks/{id}`
**Headers Requeridos:** `Authorization: Bearer <token>`

**Ejemplo cURL:**
```bash
curl -X GET http://localhost:3000/api/tasks/TU_TASK_ID_AQUI \
-H "Authorization: Bearer TU_ACCESS_TOKEN_AQUI"
```

---

### 3.3 Crear Tarea
Crea una nueva tarea. `dueDate` (Fecha de vencimiento) y `complexity` son opcionales. La complejidad puede ser `LOW`, `MEDIUM` o `HIGH`.

**Endpoint:** `POST /tasks`
**Headers Requeridos:** `Authorization: Bearer <token>`

**Ejemplo cURL:**
```bash
curl -X POST http://localhost:3000/api/tasks \
-H "Authorization: Bearer TU_ACCESS_TOKEN_AQUI" \
-H "Content-Type: application/json" \
-d '{
  "title": "Hacer presentación de ventas",
  "description": "Preparar los slides para el cliente principal",
  "dueDate": "2026-05-15T09:00:00Z",
  "complexity": "HIGH"
}'
```

---

### 3.4 Editar Tarea
Modifica los datos de una tarea existente. Puedes enviar solo los campos que deseas actualizar.

**Endpoint:** `PUT /tasks/{id}`
**Headers Requeridos:** `Authorization: Bearer <token>`

**Ejemplo cURL:**
```bash
curl -X PUT http://localhost:3000/api/tasks/TU_TASK_ID_AQUI \
-H "Authorization: Bearer TU_ACCESS_TOKEN_AQUI" \
-H "Content-Type: application/json" \
-d '{
  "title": "Hacer presentación de ventas (Editado)",
  "status": "IN_PROGRESS"
}'
```

---

### 3.5 Completar Tarea (Acción Rápida)
Ruta optimizada para cambiar el estado de la tarea a completado (`COMPLETED`) y guardar la fecha de finalización automáticamente, sin tener que enviar todo el objeto de la tarea. Ideal para un checkbox en el UI.

**Endpoint:** `PATCH /tasks/{id}/complete`
**Headers Requeridos:** `Authorization: Bearer <token>`

**Ejemplo cURL:**
```bash
curl -X PATCH http://localhost:3000/api/tasks/TU_TASK_ID_AQUI/complete \
-H "Authorization: Bearer TU_ACCESS_TOKEN_AQUI"
```

---

## 📝 4. Gestión de Logs (Auditoría)

### 4.1 Listar Archivos de Log
Obtiene una lista con todos los archivos de registro generados por el servidor (ej. `error-2023-10-25.log`).

**Endpoint:** `GET /logs`
**Headers Requeridos:** `Authorization: Bearer <token>`

**Ejemplo cURL:**
```bash
curl -X GET http://localhost:3000/api/logs \
-H "Authorization: Bearer TU_ACCESS_TOKEN_AQUI"
```

**Respuesta esperada:**
```json
{
  "success": true,
  "message": "Log files retrieved successfully",
  "data": [
    "combined-2026-05-06.log",
    "error-2026-05-06.log"
  ]
}
```

---

### 4.2 Leer Contenido del Log
Obtiene los registros de un archivo de log específico, procesados como un array de objetos JSON.

**Endpoint:** `GET /logs/{filename}`
**Headers Requeridos:** `Authorization: Bearer <token>`

**Ejemplo cURL:**
```bash
curl -X GET http://localhost:3000/api/logs/error-2026-05-06.log \
-H "Authorization: Bearer TU_ACCESS_TOKEN_AQUI"
```

**Respuesta esperada:**
```json
{
  "success": true,
  "message": "Log content retrieved successfully",
  "data": [
    {
      "level": "error",
      "message": "[GET] /api/some-route >> Internal Server Error",
      "stack": "Error: ...",
      "timestamp": "2026-05-06 14:00:00"
    }
  ]
}
```
