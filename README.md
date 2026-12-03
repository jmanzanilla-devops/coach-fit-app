# CC Athletics

Plataforma web de gestión de entrenamiento para conectar el trabajo del coach con el seguimiento del alumno. Centraliza clases, planificación, resultados y feedback en una experiencia adaptable a móvil y escritorio.

## Propósito

CC Athletics ayuda a organizar la operación diaria de un servicio de entrenamiento personal: el coach planifica y acompaña; el alumno consulta sus clases y registra su progreso real.

## Funcionalidades

### Coach

- Consultar y administrar la agenda de clases, con vistas semanal y de lista, filtros y búsqueda.
- Publicar horarios recurrentes y programar clases para alumnos o clientes externos.
- Editar o cancelar clases y enviar avisos relacionados con los cambios.
- Asignar entrenamientos con uno o varios ejercicios, incluyendo series, repeticiones, carga objetivo y notas técnicas.
- Consultar el directorio y las fichas de alumnos, junto con su historial de resultados y feedback.
- Importar clases y entrenamientos desde hojas de cálculo y exportar reportes de asistencia.
- Publicar comunicados para alumnos.

### Alumno

- Consultar clases próximas y finalizadas, cancelar una reserva futura y revisar el historial de una clase.
- Dejar una valoración después de completar una clase.
- Consultar el plan asignado por el coach y registrar por separado el resultado real de cada ejercicio.
- Revisar el historial de cargas, gráficos de progreso y notas asociadas a sus resultados.
- Leer los comunicados del coach.

### Cuenta y experiencia

- Crear una cuenta de alumno, iniciar sesión y recuperar el acceso.
- Editar el perfil y las preferencias visuales.
- Usar una interfaz adaptable a móvil y escritorio, con metadatos de instalación web para dispositivos compatibles.

## Alcance actual

El proyecto contiene el cliente web de CC Athletics y contempla dos roles: `coach` y `alumno`. El registro público crea cuentas de alumno; las cuentas de coach deben habilitarse mediante el proceso administrativo configurado en el backend.

El frontend se integra con Supabase para autenticación, datos y almacenamiento de avatares. Las notificaciones por correo y los recordatorios programados dependen de funciones y configuración del backend.

Este repositorio **no incluye actualmente el esquema completo de base de datos, las políticas RLS ni las funciones Edge de Supabase**; esos recursos se administran por separado y están excluidos por `.gitignore`. Para desplegar el proyecto en otro entorno, primero hay que preparar el backend con las tablas, permisos, almacenamiento y funciones que utiliza la aplicación.

La aplicación cuenta con un manifiesto web, pero no ofrece funcionamiento offline completo. Pagos, suscripciones y una aplicación móvil nativa no forman parte del alcance actual.

## Tecnologías

- React 19 y Vite 8
- Supabase JavaScript SDK para autenticación y acceso al backend
- Tailwind CSS 4 para estilos
- Lucide React para iconografía
- SheetJS (`xlsx`) para importar y exportar hojas de cálculo

## Requisitos

- Node.js `^20.19.0` o `>=22.12.0`
- npm
- Un proyecto Supabase configurado para la aplicación

## Inicio local

1. Instala las dependencias:

   ```bash
   npm install
   ```

2. Crea un archivo `.env.local` en la raíz y configura las credenciales públicas del proyecto Supabase:

   ```dotenv
   VITE_SUPABASE_URL=https://<project-ref>.supabase.co
   VITE_SUPABASE_ANON_KEY=<publishable-or-anon-key>
   ```

   Usa únicamente la clave pública `anon`/publishable en el frontend. **Nunca incluyas una clave `service_role` en variables `VITE_*`, en el código del cliente ni en el repositorio.**

3. Inicia el servidor de desarrollo:

   ```bash
   npm run dev
   ```

## Comandos

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia Vite en modo desarrollo. |
| `npm run build` | Genera la compilación de producción en `dist/`. |
| `npm run preview` | Sirve localmente la compilación generada. |
| `npm run lint` | Ejecuta ESLint sobre el proyecto. |

## Servicios del backend requeridos

- **Supabase Auth y base de datos:** perfiles y registros de clases, planificación, resultados, feedback y comunicados, con políticas de acceso por rol.
- **Storage:** bucket `avatars` para fotos de perfil.
- **Correo:** la aplicación invoca la función Edge `resend-email` para enviar avisos.
- **Recordatorios de clases:** el backend puede programar el envío mediante `send-class-reminders`; requiere que la función y el programador estén configurados en Supabase.

Las claves privadas y los secretos de funciones deben permanecer en el backend, nunca en el cliente web.

### Recuperación de contraseña

El enlace de recuperación lo envía Supabase Auth. Que la solicitud sea aceptada por la API no confirma que el mensaje haya llegado al buzón. Si no se recibe, revisa spam/promociones, el remitente y la configuración SMTP de Auth, la plantilla de recuperación y que la URL de la aplicación esté permitida en la lista de redirecciones de Supabase Auth.

## Estructura principal

```text
public/
  manifest.json       Identidad de instalación web
src/
  App.jsx             Autenticación, vistas de coach y alumno
  index.css           Estilos globales
  main.jsx            Punto de entrada de React
```
