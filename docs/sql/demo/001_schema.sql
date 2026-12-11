-- =====================================================================
-- DEMO · Paso 1: esquema (tablas) en el proyecto Supabase de DEMO.
-- Ejecutar en el SQL Editor del proyecto demo, NO en el de producción.
-- Derivado del esquema real, reordenado para que se pueda ejecutar.
-- =====================================================================

create extension if not exists pgcrypto;

create table public.profiles (
  id uuid not null,
  nombre text not null,
  telefono text,
  rol text not null default 'alumno' check (rol = any (array['coach','alumno'])),
  notas_generales text,
  created_at timestamptz default now(),
  avatar text default '💪',
  notif_clases boolean default true,
  notif_rutinas boolean default true,
  email text,
  edad smallint,
  bio text,
  objetivo text,
  lesiones text,
  tema_color text default 'emerald',
  constraint profiles_pkey primary key (id),
  constraint profiles_id_fkey foreign key (id) references auth.users(id) on delete cascade
);

create table public.disponibilidad (
  id uuid not null default gen_random_uuid(),
  fecha date not null,
  hora_inicio time not null,
  hora_fin time not null,
  ubicacion text default 'Gimnasio Edificio',
  cupos_maximos integer default 1,
  activo boolean default true,
  created_at timestamptz default now(),
  cupos_max integer default 1,
  modalidad text default 'Presencial',
  latitud numeric,
  longitud numeric,
  constraint disponibilidad_pkey primary key (id)
);

create table public.reservas (
  id uuid not null default gen_random_uuid(),
  disponibilidad_id uuid,
  alumno_id uuid not null,
  estado text default 'confirmada' check (estado = any (array['confirmada','cancelada','completada'])),
  created_at timestamptz default now(),
  recordatorio_15m_enviado boolean not null default false,
  standby boolean not null default false,
  standby_motivo text,
  standby_mensaje text,
  standby_desde timestamptz,
  constraint reservas_pkey primary key (id),
  constraint reservas_disponibilidad_id_fkey foreign key (disponibilidad_id) references public.disponibilidad(id),
  constraint reservas_alumno_id_fkey foreign key (alumno_id) references public.profiles(id) on delete cascade
);

create table public.entrenamientos_asignados (
  id uuid not null default gen_random_uuid(),
  coach_id uuid not null,
  alumno_id uuid not null,
  ejercicio text not null,
  series integer not null check (series > 0),
  repeticiones integer not null check (repeticiones > 0),
  peso_objetivo_kg numeric check (peso_objetivo_kg is null or peso_objetivo_kg >= 0),
  rpe_objetivo integer check (rpe_objetivo is null or (rpe_objetivo >= 1 and rpe_objetivo <= 10)),
  notas_tecnicas text,
  fecha date not null default current_date,
  historial_carga_id text unique,
  created_at timestamptz not null default now(),
  repeticiones_min integer not null,
  repeticiones_max integer not null,
  constraint entrenamientos_asignados_pkey primary key (id),
  constraint entrenamientos_asignados_coach_id_fkey foreign key (coach_id) references auth.users(id) on delete cascade,
  constraint entrenamientos_asignados_alumno_id_fkey foreign key (alumno_id) references auth.users(id) on delete cascade
);

create table public.historial_cargas (
  id uuid not null default gen_random_uuid(),
  alumno_id uuid not null,
  fecha date not null default current_date,
  ejercicio text not null,
  series integer not null,
  repeticiones integer not null,
  peso_kg numeric not null,
  rpe integer check (rpe >= 1 and rpe <= 10),
  notas_tecnicas text,
  created_at timestamptz default now(),
  feedback_alumno text,
  origen text not null default 'coach' check (origen = any (array['coach','alumno'])),
  entrenamiento_asignado_id uuid,
  constraint historial_cargas_pkey primary key (id),
  constraint historial_cargas_alumno_id_fkey foreign key (alumno_id) references public.profiles(id) on delete cascade,
  constraint historial_cargas_entrenamiento_asignado_id_fkey foreign key (entrenamiento_asignado_id) references public.entrenamientos_asignados(id)
);

create table public.comunicados (
  id uuid not null default gen_random_uuid(),
  alumno_id uuid,
  titulo text not null,
  contenido text not null,
  created_at timestamptz default now(),
  constraint comunicados_pkey primary key (id),
  constraint comunicados_alumno_id_fkey foreign key (alumno_id) references public.profiles(id) on delete cascade
);

create table public.ejercicios (
  id uuid not null default gen_random_uuid(),
  nombre text not null,
  categoria text not null,
  descripcion text not null,
  video_url text,
  created_at timestamptz not null default timezone('utc', now()),
  constraint ejercicios_pkey primary key (id)
);

create table public.mensajes (
  id uuid not null default gen_random_uuid(),
  remitente_id uuid not null,
  destinatario_id uuid,
  contenido text not null,
  created_at timestamptz not null default timezone('utc', now()),
  constraint mensajes_pkey primary key (id),
  constraint mensajes_remitente_id_fkey foreign key (remitente_id) references public.profiles(id) on delete cascade,
  constraint mensajes_destinatario_id_fkey foreign key (destinatario_id) references public.profiles(id) on delete cascade
);

create table public.configuracion_app (
  clave text not null,
  valor boolean not null default false,
  constraint configuracion_app_pkey primary key (clave)
);

create table public.resenas_clases (
  id uuid not null default gen_random_uuid(),
  reserva_id uuid,
  alumno_id uuid,
  estrellas smallint not null check (estrellas >= 1 and estrellas <= 5),
  comentario text,
  created_at timestamptz not null default timezone('utc', now()),
  constraint resenas_clases_pkey primary key (id),
  constraint resenas_clases_reserva_id_fkey foreign key (reserva_id) references public.reservas(id) on delete cascade,
  constraint resenas_clases_alumno_id_fkey foreign key (alumno_id) references public.profiles(id) on delete cascade
);

create table public.reservas_externas (
  id uuid not null default gen_random_uuid(),
  coach_id uuid not null,
  disponibilidad_id uuid not null,
  alumno_id uuid,
  nombre text not null check (length(trim(both from nombre)) > 0),
  email text not null check (email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  telefono text,
  recordatorio_15m_enviado boolean not null default false,
  created_at timestamptz not null default now(),
  standby boolean not null default false,
  standby_motivo text,
  standby_mensaje text,
  standby_desde timestamptz,
  constraint reservas_externas_pkey primary key (id),
  constraint reservas_externas_coach_id_fkey foreign key (coach_id) references auth.users(id) on delete cascade,
  constraint reservas_externas_disponibilidad_id_fkey foreign key (disponibilidad_id) references public.disponibilidad(id),
  constraint reservas_externas_alumno_id_fkey foreign key (alumno_id) references auth.users(id)
);

-- Bucket público para fotos de perfil (la app usa 'avatars')
insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true)
on conflict (id) do nothing;
