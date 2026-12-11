# Entorno demo (Supabase aparte)

1. Crea un proyecto nuevo en Supabase (p. ej. `coach-fit-demo`). **No uses el de producción.**
2. En su SQL Editor ejecuta, en orden: `001_schema.sql`, `002_seguridad.sql`, `003_datos_demo.sql`.
3. En Authentication → Providers → Email, desactiva "Confirm email" (para que los usuarios demo entren sin correo).
4. Segundo proyecto en Vercel (mismo repo) con estas variables:
   - `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` del proyecto demo
   - `VITE_APP_URL` con la URL de la demo
5. Credenciales demo: `demo.coach@example.com` y `demo.alumno@example.com`, clave `Demo1234!`.

Notas:
- La Edge Function `resend-email` no existe en el proyecto demo: no se envían correos (la app lo tolera).
- Para refrescar las fechas de la demo, vuelve a ejecutar `003_datos_demo.sql`.
- Las políticas RLS de `002_seguridad.sql` son copia de producción; las funciones y el storage son equivalentes hechos para la demo.
