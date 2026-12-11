-- =====================================================================
-- DEMO · Paso 2: seguridad (RLS), función de coach y alta de usuarios.
-- OJO: estas políticas fueron diseñadas para la DEMO a partir del uso
-- que hace la app; no son una copia de producción.
-- =====================================================================

create or replace function public.es_coach()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and rol = 'coach');
$$;

-- Alta automática de perfil al registrarse (rol alumno por defecto)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, nombre, email, telefono, rol)
  values (new.id,
          coalesce(new.raw_user_meta_data->>'nombre', split_part(new.email, '@', 1)),
          new.email,
          new.raw_user_meta_data->>'telefono',
          'alumno')
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- El coach puede cambiar el avatar de un alumno (la app llama a este RPC)
create or replace function public.coach_update_student_avatar(p_student_id uuid, p_avatar text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.es_coach() then raise exception 'Solo el coach puede hacerlo'; end if;
  update public.profiles set avatar = p_avatar where id = p_student_id and rol = 'alumno';
end $$;

-- Activar RLS
alter table public.profiles enable row level security;
alter table public.disponibilidad enable row level security;
alter table public.reservas enable row level security;
alter table public.reservas_externas enable row level security;
alter table public.entrenamientos_asignados enable row level security;
alter table public.historial_cargas enable row level security;
alter table public.comunicados enable row level security;
alter table public.ejercicios enable row level security;
alter table public.mensajes enable row level security;
alter table public.configuracion_app enable row level security;
alter table public.resenas_clases enable row level security;

-- profiles: cada uno ve/edita el suyo; el coach ve y edita todos; el alumno ve al coach
create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or public.es_coach() or rol = 'coach');
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid() or public.es_coach()) with check (id = auth.uid() or public.es_coach());
create policy profiles_insert on public.profiles for insert to authenticated
  with check (id = auth.uid() and rol = 'alumno');

-- disponibilidad: todos los autenticados leen; solo el coach escribe
create policy disp_select on public.disponibilidad for select to authenticated using (true);
create policy disp_write on public.disponibilidad for all to authenticated
  using (public.es_coach()) with check (public.es_coach());

-- reservas: el alumno gestiona las suyas; el coach todas
create policy res_select on public.reservas for select to authenticated
  using (alumno_id = auth.uid() or public.es_coach());
create policy res_insert on public.reservas for insert to authenticated
  with check (alumno_id = auth.uid() or public.es_coach());
create policy res_update on public.reservas for update to authenticated
  using (alumno_id = auth.uid() or public.es_coach()) with check (alumno_id = auth.uid() or public.es_coach());
create policy res_delete on public.reservas for delete to authenticated
  using (alumno_id = auth.uid() or public.es_coach());

-- reservas_externas: solo coach
create policy rext_all on public.reservas_externas for all to authenticated
  using (public.es_coach()) with check (public.es_coach());

-- entrenamientos_asignados: coach todo; alumno lee y actualiza los suyos
create policy ent_select on public.entrenamientos_asignados for select to authenticated
  using (alumno_id = auth.uid() or public.es_coach());
create policy ent_coach on public.entrenamientos_asignados for all to authenticated
  using (public.es_coach()) with check (public.es_coach());
create policy ent_update_alumno on public.entrenamientos_asignados for update to authenticated
  using (alumno_id = auth.uid()) with check (alumno_id = auth.uid());

-- historial_cargas: alumno ve/crea las suyas; coach todo
create policy hist_select on public.historial_cargas for select to authenticated
  using (alumno_id = auth.uid() or public.es_coach());
create policy hist_insert on public.historial_cargas for insert to authenticated
  with check (alumno_id = auth.uid() or public.es_coach());
create policy hist_update on public.historial_cargas for update to authenticated
  using (alumno_id = auth.uid() or public.es_coach());
create policy hist_delete on public.historial_cargas for delete to authenticated
  using (public.es_coach());

-- comunicados: alumno lee los suyos y los generales (alumno_id null); coach todo
create policy com_select on public.comunicados for select to authenticated
  using (alumno_id = auth.uid() or alumno_id is null or public.es_coach());
create policy com_write on public.comunicados for all to authenticated
  using (public.es_coach()) with check (public.es_coach());

-- ejercicios y configuración: todos leen; coach escribe
create policy ejer_select on public.ejercicios for select to authenticated using (true);
create policy ejer_write on public.ejercicios for all to authenticated
  using (public.es_coach()) with check (public.es_coach());
create policy conf_select on public.configuracion_app for select to authenticated using (true);
create policy conf_write on public.configuracion_app for all to authenticated
  using (public.es_coach()) with check (public.es_coach());

-- mensajes (chat retirado en la app; se mantiene por compatibilidad)
create policy msg_select on public.mensajes for select to authenticated
  using (remitente_id = auth.uid() or destinatario_id = auth.uid() or public.es_coach());
create policy msg_insert on public.mensajes for insert to authenticated
  with check (remitente_id = auth.uid());

-- reseñas: alumno crea y ve las suyas; coach ve todas
create policy rsn_select on public.resenas_clases for select to authenticated
  using (alumno_id = auth.uid() or public.es_coach());
create policy rsn_insert on public.resenas_clases for insert to authenticated
  with check (alumno_id = auth.uid());

-- Storage: fotos de perfil legibles por todos; cada usuario sube en su carpeta
create policy avatars_read on storage.objects for select using (bucket_id = 'avatars');
create policy avatars_insert on storage.objects for insert to authenticated with check (bucket_id = 'avatars');
create policy avatars_update on storage.objects for update to authenticated using (bucket_id = 'avatars');
