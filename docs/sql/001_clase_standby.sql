-- ============================================================================
-- 001 · Clases en standby / pendientes de reprogramar
-- Ejecutar UNA VEZ en Supabase (SQL Editor) antes de usar la función.
-- Es seguro re-ejecutarlo: usa "if not exists".
-- ============================================================================

alter table public.reservas
  add column if not exists standby boolean not null default false,
  add column if not exists standby_motivo text,
  add column if not exists standby_mensaje text,
  add column if not exists standby_desde timestamptz;

alter table public.reservas_externas
  add column if not exists standby boolean not null default false,
  add column if not exists standby_motivo text,
  add column if not exists standby_mensaje text,
  add column if not exists standby_desde timestamptz;

-- ----------------------------------------------------------------------------
-- Permisos (RLS)
-- El coach debe poder ACTUALIZAR reservas y reservas_externas. Si al poner una
-- clase en standby la app responde "no tienes permiso", revisa tus políticas
-- actuales y, si falta, agrega algo equivalente a lo siguiente (ajusta a tu
-- esquema; está comentado a propósito):
--
-- create policy "coach actualiza reservas" on public.reservas
--   for update using (
--     exists (select 1 from public.profiles p where p.id = auth.uid() and p.rol = 'coach')
--   );
-- create policy "coach actualiza reservas externas" on public.reservas_externas
--   for update using (
--     exists (select 1 from public.profiles p where p.id = auth.uid() and p.rol = 'coach')
--   );
-- ----------------------------------------------------------------------------

-- Nota: si tienes recordatorios automáticos de clases (send-class-reminders),
-- conviene que ignoren las reservas con standby = true.
