-- =====================================================================
-- DEMO · Paso 3: usuarios y datos ficticios. Se puede volver a ejecutar
-- para "refrescar" las fechas (borra y recrea los datos demo).
--
--   Coach demo : demo.coach@example.com   / Demo1234!
--   Alumno demo: demo.alumno@example.com  / Demo1234!
-- =====================================================================

-- Limpieza previa (solo datos demo)
delete from public.resenas_clases;
delete from public.reservas_externas;
delete from public.reservas;
delete from public.historial_cargas;
delete from public.entrenamientos_asignados;
delete from public.comunicados;
delete from public.disponibilidad;
delete from auth.identities where user_id in (
  'd0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8000-000000000002',
  'd0000000-0000-4000-8000-000000000003','d0000000-0000-4000-8000-000000000004');
delete from auth.users where id in (
  'd0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8000-000000000002',
  'd0000000-0000-4000-8000-000000000003','d0000000-0000-4000-8000-000000000004');

-- Usuarios de autenticación
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
)
select '00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated', u.email,
       crypt('Demo1234!', gen_salt('bf')), now(),
       '{"provider":"email","providers":["email"]}'::jsonb,
       jsonb_build_object('nombre', u.nombre),
       now(), now(), '', '', '', ''
from (values
  ('d0000000-0000-4000-8000-000000000001'::uuid, 'demo.coach@example.com',  'Coach Demo'),
  ('d0000000-0000-4000-8000-000000000002'::uuid, 'demo.alumno@example.com', 'Alumno Demo'),
  ('d0000000-0000-4000-8000-000000000003'::uuid, 'laura.demo@example.com',  'Laura Pérez'),
  ('d0000000-0000-4000-8000-000000000004'::uuid, 'mateo.demo@example.com',  'Mateo Rojas')
) as u(id, email, nombre);

insert into auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
select gen_random_uuid(), id, id::text, 'email',
       jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true),
       now(), now(), now()
from auth.users
where id in ('d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8000-000000000002',
             'd0000000-0000-4000-8000-000000000003','d0000000-0000-4000-8000-000000000004');

-- Perfiles (el trigger ya crea uno como 'alumno'; aquí se ajustan)
insert into public.profiles (id, nombre, email, rol, avatar, edad, objetivo, bio, telefono)
values
 ('d0000000-0000-4000-8000-000000000001','Coach Demo','demo.coach@example.com','coach','🏋️',34,null,'Entrenador de demostración.','+56900000001'),
 ('d0000000-0000-4000-8000-000000000002','Alumno Demo','demo.alumno@example.com','alumno','💪',29,'Ganar fuerza y mejorar la resistencia','Entreno hace 1 año, busco progresar en básicos.','+56900000002'),
 ('d0000000-0000-4000-8000-000000000003','Laura Pérez','laura.demo@example.com','alumno','🔥',31,'Preparar una media maratón','Corredora recreativa.','+56900000003'),
 ('d0000000-0000-4000-8000-000000000004','Mateo Rojas','mateo.demo@example.com','alumno','⚡',24,'Hipertrofia','Primer año de gimnasio.','+56900000004')
on conflict (id) do update set nombre = excluded.nombre, rol = excluded.rol, avatar = excluded.avatar,
  edad = excluded.edad, objetivo = excluded.objetivo, bio = excluded.bio, telefono = excluded.telefono, email = excluded.email;

-- Bloques de horario relativos a hoy
insert into public.disponibilidad (id, fecha, hora_inicio, hora_fin, ubicacion, modalidad, cupos_max, cupos_maximos, activo) values
 ('e0000000-0000-4000-8000-000000000001', current_date - 7, '09:00','10:00','Gimnasio Demo Centro','Presencial',1,1,true),
 ('e0000000-0000-4000-8000-000000000002', current_date - 3, '18:00','19:00','Gimnasio Demo Centro','Presencial',1,1,true),
 ('e0000000-0000-4000-8000-000000000003', current_date + 1, '09:00','10:00','Gimnasio Demo Centro','Presencial',1,1,true),
 ('e0000000-0000-4000-8000-000000000004', current_date + 2, '18:30','19:30','Online (Zoom)','Online',1,1,true),
 ('e0000000-0000-4000-8000-000000000005', current_date + 3, '07:30','08:30','Gimnasio Demo Centro','Presencial',1,1,true),
 ('e0000000-0000-4000-8000-000000000006', current_date + 4, '17:00','18:00','Gimnasio Demo Centro','Presencial',1,1,true),
 ('e0000000-0000-4000-8000-000000000007', current_date + 5, '10:00','11:00','Gimnasio Demo Centro','Presencial',1,1,true),
 ('e0000000-0000-4000-8000-000000000008', current_date + 6, '19:00','20:00','Gimnasio Demo Centro','Presencial',1,1,true);

-- Reservas: finalizadas, próximas, una en standby y una externa
insert into public.reservas (id, disponibilidad_id, alumno_id, estado, standby, standby_motivo, standby_mensaje, standby_desde) values
 ('f0000000-0000-4000-8000-000000000001','e0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8000-000000000002','completada',false,null,null,null),
 ('f0000000-0000-4000-8000-000000000002','e0000000-0000-4000-8000-000000000002','d0000000-0000-4000-8000-000000000003','completada',false,null,null,null),
 ('f0000000-0000-4000-8000-000000000003','e0000000-0000-4000-8000-000000000003','d0000000-0000-4000-8000-000000000002','confirmada',false,null,null,null),
 ('f0000000-0000-4000-8000-000000000004','e0000000-0000-4000-8000-000000000004','d0000000-0000-4000-8000-000000000003','confirmada',false,null,null,null),
 ('f0000000-0000-4000-8000-000000000005','e0000000-0000-4000-8000-000000000005','d0000000-0000-4000-8000-000000000004','confirmada',false,null,null,null),
 ('f0000000-0000-4000-8000-000000000006','e0000000-0000-4000-8000-000000000006','d0000000-0000-4000-8000-000000000002','confirmada',true,'Lluvia intensa','Te escribo para reprogramar la sesión.', now());

insert into public.reservas_externas (coach_id, disponibilidad_id, nombre, email, telefono) values
 ('d0000000-0000-4000-8000-000000000001','e0000000-0000-4000-8000-000000000007','Cliente Externo (sin cuenta)','externo.demo@example.com','+56900000009');

-- Reseña de una clase finalizada
insert into public.resenas_clases (reserva_id, alumno_id, estrellas, comentario) values
 ('f0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8000-000000000002',5,'Excelente sesión, muy clara la técnica.');

-- Entrenamientos asignados e historial de cargas
insert into public.entrenamientos_asignados (id, coach_id, alumno_id, ejercicio, series, repeticiones, repeticiones_min, repeticiones_max, peso_objetivo_kg, rpe_objetivo, notas_tecnicas, fecha) values
 ('a0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8000-000000000002','Sentadilla trasera',4,8,6,8,80,8,'Espalda neutra, baja controlado.', current_date),
 ('a0000000-0000-4000-8000-000000000002','d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8000-000000000002','Press de banca',4,8,6,8,60,8,'Escápulas retraídas.', current_date),
 ('a0000000-0000-4000-8000-000000000003','d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8000-000000000003','Peso muerto rumano',3,10,8,10,50,7,'Cadera atrás, rodillas semiflexionadas.', current_date);

insert into public.historial_cargas (alumno_id, fecha, ejercicio, series, repeticiones, peso_kg, rpe, notas_tecnicas, origen) values
 ('d0000000-0000-4000-8000-000000000002', current_date - 21, 'Sentadilla trasera',4,8,65,7,'Buen ritmo.','coach'),
 ('d0000000-0000-4000-8000-000000000002', current_date - 14, 'Sentadilla trasera',4,8,70,8,'Subir 5 kg la próxima.','coach'),
 ('d0000000-0000-4000-8000-000000000002', current_date - 7,  'Sentadilla trasera',4,8,75,8,'Técnica sólida.','coach'),
 ('d0000000-0000-4000-8000-000000000002', current_date - 7,  'Press de banca',4,8,55,8,'Controlar la bajada.','coach'),
 ('d0000000-0000-4000-8000-000000000003', current_date - 7,  'Peso muerto rumano',3,10,45,7,'Mantener espalda neutra.','coach');

-- Avisos
insert into public.comunicados (alumno_id, titulo, contenido) values
 (null, 'Bienvenido a la demo', 'Esta es una cuenta de demostración con datos ficticios. Explora agenda, progreso y avisos.'),
 ('d0000000-0000-4000-8000-000000000002', 'Tu próxima sesión', 'Recuerda llegar 10 minutos antes y traer tu botella de agua.');

insert into public.configuracion_app (clave, valor) values ('demo', true) on conflict (clave) do nothing;
