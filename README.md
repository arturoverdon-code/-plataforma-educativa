
# Plataforma Educativa Universitaria

Plataforma web educativa inspirada en Khan Academy, orientada al aprendizaje universitario. Su objetivo es permitir que los estudiantes consulten cursos, estudien lecciones, resuelvan ejercicios y realicen evaluaciones, mientras que los profesores podrán administrar el contenido académico.

## 1. Objetivo del proyecto

Desarrollar una plataforma educativa que facilite el acceso a contenidos académicos y permita dar seguimiento al aprendizaje de los estudiantes.

### Tipos de usuarios

- **Estudiante:** consultar cursos, estudiar lecciones, resolver ejercicios y realizar evaluaciones.
- **Profesor:** administrar cursos, unidades, lecciones y actividades.
- **Administrador:** administrar usuarios y supervisar la plataforma.

La primera versión prioriza las funcionalidades destinadas a los estudiantes.

## 2. Tecnologías utilizadas

| Tecnología | Función |
|---|---|
| React | Desarrollo del frontend |
| Vite | Entorno de desarrollo del frontend |
| Python | Lenguaje del backend |
| FastAPI | Desarrollo de la API REST |
| SQLAlchemy | ORM para interactuar con MySQL |
| MySQL | Sistema de gestión de base de datos |
| PyMySQL | Conector entre Python y MySQL |
| Pydantic | Validación de datos |
| Git y GitHub | Control de versiones y colaboración |

## 3. Decisiones de diseño

- El contenido académico será editable por los profesores.
- Los nuevos usuarios podrán registrarse libremente, pero tendrán el rol de estudiante por defecto.
- Los permisos de profesor y administrador serán asignados mediante mecanismos autorizados.
- Los videos educativos podrán integrarse mediante enlaces de YouTube.
- El contenido de las lecciones utilizará un editor de texto enriquecido (Tiptap).
- La ejecución de programas en C se realizará externamente, utilizando herramientas como Code::Blocks o VS Code.
- No se ejecutará código proporcionado por estudiantes directamente en el servidor.

## 4. Estructura del proyecto

```text
plataforma-educativa/
│
├── backend/
│   ├── models/
│   ├── routers/
│   ├── schemas/
│   ├── services/
│   ├── .env
│   ├── .env.example
│   ├── requirements.txt
│   ├── database.py
│   └── main.py
│
├── database/
│   └── plataforma_educativa.sql
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── App.jsx
│   │   └── App.css
│   ├── package.json
│   └── package-lock.json
│
├── .gitignore
└── README.md
```

## 5. Estado actual del desarrollo

### Base de datos

- [x] Diseño del modelo relacional.
- [x] Creación de la base de datos MySQL.
- [x] Creación de 15 tablas.
- [x] Inserción de datos iniciales.
- [x] Respaldo SQL de la base de datos.
- [x] Publicación del respaldo en GitHub.

### Backend

- [x] Configuración del entorno virtual de Python.
- [x] Instalación de dependencias.
- [x] Configuración de conexión con MySQL.
- [x] Creación de 15 modelos SQLAlchemy.
- [x] Configuración de relaciones entre modelos.
- [x] Configuración inicial de FastAPI.
- [x] Endpoint para consultar todos los cursos.
- [x] Prueba de conexión y consultas a MySQL.
- [ ] Completar los endpoints de la API.

### Frontend

- [x] Creación del proyecto React con Vite.
- [x] Configuración inicial de componentes.
- [x] Componente Header.
- [x] Componente Welcome.
- [x] Componente CourseCard.
- [x] Componente UnitsList.
- [x] Primera interfaz visual.
- [ ] Integración con la API del backend.
- [ ] Implementación de navegación.
- [ ] Implementación de interfaces para estudiantes y profesores.

### GitHub

- [x] Creación del repositorio.
- [x] Publicación del código fuente.
- [x] Configuración de .gitignore.
- [x] Exclusión de credenciales y entornos virtuales.
- [x] Publicación del respaldo SQL.
- [x] Publicación de la plantilla .env.example.
- [ ] Incorporación de colaboradores.
- [ ] Organización del trabajo mediante tareas y ramas.

## 6. Base de datos

Nombre: `plataforma_educativa`

La base de datos contiene las siguientes tablas:

| Tabla | Descripción |
|---|---|
| users | Usuarios del sistema |
| courses | Cursos |
| course_teachers | Profesores asignados a cursos |
| enrollments | Inscripciones de estudiantes |
| units | Unidades de los cursos |
| lessons | Lecciones |
| resources | Recursos educativos |
| exercises | Ejercicios |
| exercise_options | Opciones de ejercicios |
| exercise_attempts | Intentos de ejercicios |
| assessments | Evaluaciones |
| assessment_exercises | Ejercicios de evaluaciones |
| assessment_attempts | Intentos de evaluaciones |
| assessment_answers | Respuestas de evaluaciones |
| lesson_progress | Progreso de las lecciones |

El respaldo de la base de datos se encuentra en:

`database/plataforma_educativa.sql`

## 7. Instalación en Windows

### Requisitos previos

Instalar los siguientes programas:

- Git.
- Python.
- Node.js y npm.
- MySQL Server.
- MySQL Workbench (recomendado).
- Visual Studio Code (recomendado).

### 7.1 Descargar el proyecto

Abrir una terminal y ejecutar:

```cmd
git clone https://github.com/arturoverdon-code/-plataforma-educativa.git
```

Entrar al proyecto:

```cmd
cd -plataforma-educativa
```

### 7.2 Configurar la base de datos

1. Abrir MySQL Workbench.
2. Conectarse al servidor MySQL local.
3. Abrir el archivo `database/plataforma_educativa.sql`.
4. Ejecutar el script para crear la base de datos, tablas y datos iniciales.

El script incluye la creación del esquema `plataforma_educativa`.

### 7.3 Configurar el backend

Crear el entorno virtual:

```cmd
py -m venv backend\.venv
```

Instalar las dependencias:

```cmd
backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
```

Crear el archivo de configuración:

```cmd
copy backend\.env.example backend\.env
```

Editar `backend/.env` con las credenciales del servidor MySQL local:

```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=plataforma_educativa
DB_USER=tu_usuario_mysql
DB_PASSWORD=tu_contraseña_mysql
```

No compartir este archivo ni subirlo a GitHub.

### 7.4 Ejecutar el backend

Desde la carpeta raíz del proyecto:

```cmd
backend\.venv\Scripts\python.exe -m uvicorn main:app --app-dir backend --reload
```

La API estará disponible en:

http://127.0.0.1:8000

Documentación interactiva:

http://127.0.0.1:8000/docs

### 7.5 Ejecutar el frontend

Abrir otra terminal y entrar a la carpeta del frontend:

```cmd
cd frontend
```

Instalar las dependencias:

```cmd
npm.cmd ci
```

Iniciar el servidor:

```cmd
npm.cmd run dev
```

Vite mostrará la dirección local para abrir la aplicación en el navegador.

## 8. Endpoints implementados

Actualmente se cuenta con los siguientes endpoints:

| Método | Ruta | Descripción |
|---|---|---|
| GET | / | Mensaje de bienvenida de la API |
| GET | /courses/ | Consultar todos los cursos |

La API se encuentra en una etapa inicial de desarrollo.

## 9. Funcionalidades pendientes

### Autenticación y usuarios

- [ ] Registro de estudiantes.
- [ ] Inicio y cierre de sesión.
- [ ] Cifrado seguro de contraseñas.
- [ ] Autorización mediante roles.
- [ ] Administración de usuarios.

### Cursos y contenido académico

- [ ] Consultar cursos disponibles.
- [ ] Inscribirse a cursos.
- [ ] Consultar unidades.
- [ ] Consultar lecciones.
- [ ] Crear y editar contenido académico.
- [ ] Integrar videos y recursos externos.
- [ ] Implementar el editor Tiptap.

### Ejercicios y evaluaciones

- [ ] Ejercicios de opción múltiple.
- [ ] Ejercicios de respuesta abierta.
- [ ] Ejercicios de pseudocódigo.
- [ ] Ejercicios de diagramas de flujo.
- [ ] Actividades de programación.
- [ ] Crear evaluaciones parciales y finales.
- [ ] Calificar y almacenar resultados.

### Seguimiento del aprendizaje

- [ ] Registrar el progreso de las lecciones.
- [ ] Consultar resultados de ejercicios.
- [ ] Mostrar calificaciones.
- [ ] Crear panel de seguimiento para estudiantes.

### Interfaz y experiencia de usuario

- [ ] Diseñar el panel del estudiante.
- [ ] Diseñar el panel del profesor.
- [ ] Implementar navegación entre páginas.
- [ ] Mejorar el diseño responsivo.
- [ ] Integrar frontend y backend.

### Calidad y seguridad

- [ ] Implementar pruebas automatizadas.
- [ ] Validar permisos de acceso.
- [ ] Manejar errores de la API.
- [ ] Revisar seguridad de las operaciones.
- [ ] Preparar despliegue de la plataforma.

## 10. Criterios de evaluación académica

La estructura inicial contempla un esquema de evaluación de referencia:

- Tres evaluaciones parciales: 50%.
- Evaluación final: 50%.
- Examen: mínimo 50% de cada evaluación.
- Tareas y proyectos: máximo 50% de cada evaluación.

Estos criterios podrán configurarse según las necesidades académicas.

## 11. Organización del trabajo

Las tareas se irán actualizando conforme avance el desarrollo.

Estados:

- [x] Completado.
- [ ] Pendiente.
- [ ] En desarrollo (indicarlo en la descripción de la tarea).

Se recomienda que cada integrante documente los cambios importantes y mantenga actualizado este archivo.

## 12. Colaboración con Git

Antes de comenzar a trabajar:

```cmd
git pull origin main
```

Después de realizar cambios:

```cmd
git status
git add .
git commit -m "Descripción de los cambios"
git push
```

Se recomienda trabajar en ramas independientes cuando se desarrollen funcionalidades simultáneamente.

## 13. Consideraciones importantes

- Nunca compartir el archivo `backend/.env`.
- No subir contraseñas ni credenciales a GitHub.
- Cada integrante debe configurar su propia conexión MySQL.
- Cada integrante debe instalar las dependencias localmente.
- El archivo SQL permite reconstruir la estructura y los datos iniciales de la base de datos.
- Los usuarios iniciales del respaldo tienen contraseñas provisionales (`HASH_PENDIENTE`); no deben utilizarse como cuentas funcionales hasta implementar el registro y la autenticación.

## 14. Repositorio

GitHub:

https://github.com/arturoverdon-code/-plataforma-educativa

Rama principal: `main`

---

**Estado general:** Proyecto en etapa inicial de desarrollo. La estructura de la base de datos, los modelos del backend y la interfaz inicial del frontend están creados. El siguiente objetivo es completar la API e integrar los componentes de React con el backend.
