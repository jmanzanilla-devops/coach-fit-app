<div align="center">

# CC Athletics — Coach Fit App

**Plataforma PWA de alto rendimiento para entrenadores personales y alumnos.**  
Agenda inteligente, standby y reprogramación de clases, seguimiento de cargas y notificaciones automáticas.

[![Abrir App en Vivo](https://img.shields.io/badge/Abrir_App_en_Vivo-coach--fit--app.vercel.app-10b981?style=for-the-badge&logo=vercel&logoColor=white)](https://coach-fit-app.vercel.app)

![React 19](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite 8](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Auth_&_DB-3FCF8E?style=flat-square&logo=supabase&logoColor=white)
![PWA Ready](https://img.shields.io/badge/PWA-Instalable_M%C3%B3vil_y_PC-a3e635?style=flat-square)

</div>

---

## Vista rápida

> **¿Quieres mostrar capturas aquí?** Sube tus imágenes a `docs/screenshots/` (`login.png`, `coach.png`, `alumno.png`) y se mostrarán automáticamente en esta galería.

| Login | Panel del Coach | Panel del Alumno |
| :---: | :---: | :---: |
| *Captura pendiente (`docs/screenshots/login.png`)* | *Captura pendiente (`docs/screenshots/coach.png`)* | *Captura pendiente (`docs/screenshots/alumno.png`)* |

---

## Qué hace cada rol

| Coach | Alumno |
| :--- | :--- |
| **Agenda completa** con filtros (Hoy, Próximas, Finalizadas, En standby, Todas) y exportación de reportes. | **Hero con cuenta regresiva** en vivo para la próxima clase y alertas de entrenamientos pendientes. |
| **Horarios y asignación directa**: una clase, repetición semanal con atajos (*Solo esta semana*, *Próxima semana*, *4 semanas*, *Fin de mes*) o fechas puntuales. | **Mis Clases**: próximas sesiones, clases en standby pendientes de reprogramar y reseñas post-clase. |
| **Standby y reprogramación**: pausa una clase con motivo/aviso y defínele nueva fecha cuando corresponda. | **Progreso y cargas**: registro de entrenamientos asignados y seguimiento de marcas. |
| **Clientes sin cuenta**: agenda a alumnos externos enviando confirmación directa por correo. | **Perfil y avisos**: historial de notificaciones y ficha del coach. |

---

## Arquitectura

```mermaid
flowchart LR
  User["Coach / Alumno (PC & Móvil PWA)"] --> UI["React 19 + Vite 8 + Tailwind 4"]
  UI --> Auth["Supabase Auth & PostgreSQL (RLS)"]
  UI --> Edge["Supabase Edge Functions"]
  Edge --> Mail["Brevo / Resend (Correos HTML)"]
  UI -. "Deploy continuo" .-> Vercel["Vercel"]
```

---

## Inicio rápido (desarrollo local)

1. **Clona el repositorio e instala dependencias:**
   ```bash
   git clone https://github.com/jmanzanilla-devops/coach-fit-app.git
   cd coach-fit-app
   npm install
   ```

2. **Configura tus variables de entorno** en `.env.local`:
   ```env
   VITE_SUPABASE_URL=tu_url_de_supabase
   VITE_SUPABASE_ANON_KEY=tu_anon_key_de_supabase
   VITE_APP_URL=https://coach-fit-app.vercel.app
   ```

3. **Inicia el servidor local:**
   ```bash
   npm run dev
   ```

---

## Documentación útil

- [Manual para el coach: cómo agendar clases](docs/manual-agendar-clases.md)
- [SQL de soporte para clases en standby](docs/sql/001_clase_standby.sql)

---

<div align="center">
  <sub>Construido para <strong>CC Athletics</strong> · Desplegado en Vercel</sub>
</div>
