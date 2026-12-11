-- =====================================================================
-- DEMO · Paso 2: seguridad (RLS) idéntica a producción + funciones.
-- Las políticas son copia exacta de las exportadas desde producción.
-- Las funciones (es_coach, handle_new_user, coach_update_student_avatar)
-- y las políticas de storage NO se exportaron: son equivalentes hechas
-- para la demo.
-- =====================================================================

create or replace function public.is_coach()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and rol = 'coach');
$$;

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

create or replace function public.coach_update_student_avatar(p_student_id uuid, p_avatar text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_coach() then raise exception 'Solo el coach puede hacerlo'; end if;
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

-- comunicados
create policy "Solo coach publica comunicados" on public.comunicados for all to public using (is_coach());
create policy "Ver avisos globales, propios o todos si es coach" on public.comunicados for select to public
  using ((alumno_id is null) or (auth.uid() = alumno_id) or is_coach());

-- configuracion_app
create policy "Coach puede actualizar configuracion" on public.configuracion_app for update to public
  using (auth.role() = 'authenticated');
create policy "Todos pueden leer configuracion" on public.configuracion_app for select to public
  using (auth.role() = 'authenticated');

-- disponibilidad
create policy "Cualquiera autenticado ve disponibilidad" on public.disponibilidad for select to authenticated using (true);
create policy "Solo coach gestiona disponibilidad" on public.disponibilidad for all to public using (is_coach());

-- ejercicios
create policy "Permitir gestion de ejercicios solo al coach" on public.ejercicios for all to public using (is_coach());
create policy "Permitir lectura de ejercicios a autenticados" on public.ejercicios for select to public
  using (auth.role() = 'authenticated');

-- entrenamientos_asignados
create policy coaches_manage_assigned_workouts on public.entrenamientos_asignados for all to authenticated
  using ((coach_id = auth.uid()) and exists (select 1 from profiles p where p.id = auth.uid() and p.rol = 'coach'))
  with check ((coach_id = auth.uid()) and exists (select 1 from profiles p where p.id = auth.uid() and p.rol = 'coach'));
create policy students_read_assigned_workouts on public.entrenamientos_asignados for select to authenticated
  using (alumno_id = auth.uid());

-- historial_cargas
create policy "Alumno puede agregar su feedback en cargas" on public.historial_cargas for update to public
  using (auth.uid() = alumno_id);
create policy "Alumno ve sus cargas, coach ve todas" on public.historial_cargas for select to public
  using ((auth.uid() = alumno_id) or is_coach());
create policy "Solo coach registra o edita cargas" on public.historial_cargas for all to public using (is_coach());
create policy students_insert_own_workout_results on public.historial_cargas for insert to authenticated
  with check ((alumno_id = auth.uid()) and (origen = 'alumno') and (entrenamiento_asignado_id is not null)
    and exists (select 1 from entrenamientos_asignados a
                where a.id = historial_cargas.entrenamiento_asignado_id and a.alumno_id = auth.uid()));
create policy users_read_own_or_coached_workout_results on public.historial_cargas for select to authenticated
  using ((alumno_id = auth.uid()) or exists (select 1 from entrenamientos_asignados a
    where a.id = historial_cargas.entrenamiento_asignado_id and a.coach_id = auth.uid()));

-- mensajes
create policy "Usuarios autenticados pueden enviar mensajes" on public.mensajes for insert to public
  with check (auth.uid() = remitente_id);
create policy "Usuarios autenticados pueden ver mensajes" on public.mensajes for select to public
  using (auth.role() = 'authenticated');

-- profiles
create policy "Editar perfil propio" on public.profiles for update to public using (auth.uid() = id);
create policy "Usuarios autenticados leen perfiles" on public.profiles for select to authenticated using (true);

-- resenas_clases
create policy "Permitir insertar reseñas propias" on public.resenas_clases for insert to public
  with check (auth.uid() = alumno_id);
create policy "Permitir leer reseñas" on public.resenas_clases for select to public using (true);
create policy coaches_read_class_reviews on public.resenas_clases for select to authenticated
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.rol = 'coach'));

-- reservas
create policy "Alumno crea su propia reserva" on public.reservas for insert to public
  with check ((auth.uid() = alumno_id) or is_coach());
create policy "Cancelar/actualizar reserva propia o coach" on public.reservas for update to public
  using ((auth.uid() = alumno_id) or is_coach());
create policy "Eliminar reserva propia o si es coach" on public.reservas for delete to public
  using ((auth.uid() = alumno_id) or is_coach());
create policy "Permitir actualizar reservas propias o coach" on public.reservas for update to public
  using ((auth.uid() = alumno_id) or is_coach());
create policy "Ver reservas propias o todas si es coach" on public.reservas for select to public
  using ((auth.uid() = alumno_id) or is_coach());

-- reservas_externas
create policy coaches_manage_external_reservations on public.reservas_externas for all to authenticated
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.rol = 'coach'))
  with check ((coach_id = auth.uid()) and exists (select 1 from profiles p where p.id = auth.uid() and p.rol = 'coach'));
create policy students_read_linked_external_reservations on public.reservas_externas for select to authenticated
  using (alumno_id = auth.uid());

-- Storage: fotos de perfil (no exportadas; equivalentes para la demo)
create policy avatars_read on storage.objects for select using (bucket_id = 'avatars');
create policy avatars_insert on storage.objects for insert to authenticated with check (bucket_id = 'avatars');
create policy avatars_update on storage.objects for update to authenticated using (bucket_id = 'avatars');
