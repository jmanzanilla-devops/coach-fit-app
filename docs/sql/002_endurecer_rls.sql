-- =====================================================================
-- PRODUCCIÓN · Endurecer 2 políticas RLS (ejecutar en el SQL Editor).
-- Es seguro repetirlo. Revisa el resultado de las consultas finales.
-- =====================================================================

-- 1) configuracion_app: solo el coach puede modificar (antes: cualquier autenticado)
drop policy if exists "Coach puede actualizar configuracion" on public.configuracion_app;
create policy "Coach puede actualizar configuracion" on public.configuracion_app
  for update to authenticated
  using (public.is_coach()) with check (public.is_coach());

-- 2) mensajes: solo participantes (remitente/destinatario) y el coach pueden leer
--    (antes: cualquier autenticado leía todos los mensajes)
drop policy if exists "Usuarios autenticados pueden ver mensajes" on public.mensajes;
create policy "Ver mensajes propios o si es coach" on public.mensajes
  for select to authenticated
  using (remitente_id = auth.uid() or destinatario_id = auth.uid() or public.is_coach());

-- Verificación
select tablename, policyname, cmd, qual
from pg_policies
where schemaname = 'public' and tablename in ('configuracion_app','mensajes')
order by tablename, policyname;
