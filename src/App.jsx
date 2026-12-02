import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Dumbbell, LogOut, Trash2, Send, KeyRound, XCircle, CheckCircle2 } from 'lucide-react';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default function App() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Estados de autenticación y recuperación
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'signup' | 'forgot' | 'recovery'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [authError, setAuthError] = useState(null);
  const [authMessage, setAuthMessage] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchProfile(session.user.id);
      else setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      if (event === 'PASSWORD_RECOVERY') {
        setAuthMode('recovery');
        setLoading(false);
        return;
      }
      if (session) fetchProfile(session.user.id);
      else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      if (error) throw error;
      setProfile(data);
    } catch (err) {
      console.error('Error cargando perfil:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError(null);
    setAuthMessage(null);

    try {
      if (authMode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else if (authMode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { nombre, telefono, rol: 'alumno' } }
        });
        if (error) throw error;
        setAuthMessage('¡Cuenta creada con éxito! Ya puedes iniciar sesión.');
        setAuthMode('login');
      } else if (authMode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin
        });
        if (error) throw error;
        setAuthMessage('Te enviamos un enlace a tu correo para restablecer tu contraseña. Revisa también Spam.');
      }
    } catch (err) {
      setAuthError(err.message);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setAuthError(null);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      alert('¡Contraseña actualizada correctamente!');
      setNewPassword('');
      setAuthMode('login');
      if (session) fetchProfile(session.user.id);
    } catch (err) {
      setAuthError(err.message);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setAuthMode('login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white font-sans">
        <div className="animate-pulse flex items-center gap-3">
          <Dumbbell className="w-8 h-8 text-emerald-500 animate-spin" />
          <span className="text-lg font-medium">Cargando plataforma...</span>
        </div>
      </div>
    );
  }

  // Pantalla especial cuando el usuario hace clic en el link de recuperación del correo
  if (authMode === 'recovery') {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 text-slate-100 font-sans">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
          <div className="text-center mb-6">
            <div className="inline-flex p-3 bg-emerald-500/10 rounded-xl text-emerald-400 mb-3">
              <KeyRound className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold">Nueva Contraseña</h1>
            <p className="text-sm text-slate-400 mt-1">Ingresa tu nueva clave de acceso</p>
          </div>

          {authError && (
            <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm rounded-lg">
              {authError}
            </div>
          )}

          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Nueva Contraseña (mín. 6 caracteres)</label>
              <input
                type="password"
                minLength={6}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3 rounded-xl transition-all"
            >
              Guardar Nueva Contraseña
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 text-slate-100 font-sans">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
          <div className="text-center mb-8">
            <div className="inline-flex p-3 bg-emerald-500/10 rounded-xl text-emerald-400 mb-3">
              <Dumbbell className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">CoachFit Manager</h1>
            <p className="text-sm text-slate-400 mt-1">
              {authMode === 'login' && 'Gestión de entrenamientos y progreso'}
              {authMode === 'signup' && 'Crea tu cuenta de alumno'}
              {authMode === 'forgot' && 'Recuperar acceso a tu cuenta'}
            </p>
          </div>

          {authError && (
            <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm rounded-lg">
              {authError}
            </div>
          )}

          {authMessage && (
            <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm rounded-lg flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{authMessage}</span>
            </div>
          )}

          <form onSubmit={handleAuth} className="space-y-4">
            {authMode === 'signup' && (
              <>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Nombre Completo</label>
                  <input
                    type="text"
                    required
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ej. Andrés Manzanilla"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">WhatsApp / Teléfono (Opcional)</label>
                  <input
                    type="tel"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                    placeholder="+56 9 1234 5678"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Correo electrónico</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.com"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            {authMode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Contraseña</label>
                  {authMode === 'login' && (
                    <button
                      type="button"
                      onClick={() => { setAuthMode('forgot'); setAuthError(null); setAuthMessage(null); }}
                      className="text-xs text-emerald-400 hover:underline"
                    >
                      ¿Olvidaste tu clave?
                    </button>
                  )}
                </div>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3 rounded-xl transition-all shadow-lg shadow-emerald-500/20"
            >
              {authMode === 'login' && 'Iniciar Sesión'}
              {authMode === 'signup' && 'Registrarse'}
              {authMode === 'forgot' && 'Enviar Enlace de Recuperación'}
            </button>
          </form>

          <div className="text-center mt-6 space-y-2">
            {authMode === 'login' ? (
              <button
                onClick={() => { setAuthMode('signup'); setAuthError(null); setAuthMessage(null); }}
                className="text-sm text-slate-400 hover:text-emerald-400 transition-colors"
              >
                ¿No tienes cuenta? Regístrate aquí
              </button>
            ) : (
              <button
                onClick={() => { setAuthMode('login'); setAuthError(null); setAuthMessage(null); }}
                className="text-sm text-slate-400 hover:text-emerald-400 transition-colors"
              >
                ← Volver a Iniciar Sesión
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400">
            <Dumbbell className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">CoachFit</h1>
            <p className="text-xs text-slate-400">
              Rol: <span className="text-emerald-400 font-semibold uppercase">{profile?.rol || 'Cargando...'}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium">{profile?.nombre || session.user.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-slate-400 hover:text-white transition-colors"
            title="Cerrar sesión"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto p-6">
        {profile?.rol === 'coach' ? <CoachDashboard /> : <StudentDashboard session={session} />}
      </main>
    </div>
  );
}

// ----------------------------------------------------
// VISTA DEL COACH (ADMIN)
// ----------------------------------------------------
function CoachDashboard() {
  const [activeTab, setActiveTab] = useState('agenda');
  const [disponibilidad, setDisponibilidad] = useState([]);
  const [reservas, setReservas] = useState([]);
  const [alumnos, setAlumnos] = useState([]);
  const [historialAlumno, setHistorialAlumno] = useState([]);
  const [comunicados, setComunicados] = useState([]);

  const [nuevaFecha, setNuevaFecha] = useState('');
  const [horaInicio, setHoraInicio] = useState('08:00');
  const [horaFin, setHoraFin] = useState('09:00');
  const [ubicacion, setUbicacion] = useState('Gimnasio Edificio');

  const [alumnoSeleccionado, setAlumnoSeleccionado] = useState('');
  const [ejercicio, setEjercicio] = useState('');
  const [series, setSeries] = useState(4);
  const [repeticiones, setRepeticiones] = useState(10);
  const [pesoKg, setPesoKg] = useState('');
  const [rpe, setRpe] = useState(8);
  const [notasTecnicas, setNotasTecnicas] = useState('');

  const [destinatarioNota, setDestinatarioNota] = useState('global');
  const [tituloNota, setTituloNota] = useState('');
  const [contenidoNota, setContenidoNota] = useState('');

  useEffect(() => {
    fetchCoachData();
  }, []);

  useEffect(() => {
    if (alumnoSeleccionado) fetchHistorialAlumno(alumnoSeleccionado);
    else setHistorialAlumno([]);
  }, [alumnoSeleccionado]);

  const fetchCoachData = async () => {
    const { data: disp } = await supabase.from('disponibilidad').select('*').order('fecha', { ascending: true }).order('hora_inicio', { ascending: true });
    if (disp) setDisponibilidad(disp);

    const { data: res } = await supabase.from('reservas').select('*, disponibilidad(*), profiles(nombre, telefono)').order('created_at', { ascending: false });
    if (res) setReservas(res);

    const { data: alum } = await supabase.from('profiles').select('*').eq('rol', 'alumno').order('nombre', { ascending: true });
    if (alum) setAlumnos(alum);

    const { data: coms } = await supabase.from('comunicados').select('*, profiles(nombre)').order('created_at', { ascending: false });
    if (coms) setComunicados(coms);
  };

  const fetchHistorialAlumno = async (alumnoId) => {
    const { data } = await supabase
      .from('historial_cargas')
      .select('*')
      .eq('alumno_id', alumnoId)
      .order('fecha', { ascending: false })
      .order('created_at', { ascending: false });
    if (data) setHistorialAlumno(data);
  };

  const crearDisponibilidad = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from('disponibilidad').insert([
      { fecha: nuevaFecha, hora_inicio: horaInicio, hora_fin: horaFin, ubicacion }
    ]);
    if (error) alert(error.message);
    else {
      setNuevaFecha('');
      fetchCoachData();
    }
  };

  const eliminarDisponibilidad = async (id) => {
    const { error } = await supabase.from('disponibilidad').delete().eq('id', id);
    if (error) alert(error.message);
    else fetchCoachData();
  };

  const cancelarReservaCoach = async (reservaId) => {
    if (!confirm('¿Cancelar esta reserva y volver a dejar libre el bloque?')) return;
    const { error } = await supabase.from('reservas').delete().eq('id', reservaId);
    if (error) alert(error.message);
    else fetchCoachData();
  };

  const registrarCarga = async (e) => {
    e.preventDefault();
    if (!alumnoSeleccionado) return;
    const { error } = await supabase.from('historial_cargas').insert([
      {
        alumno_id: alumnoSeleccionado,
        ejercicio,
        series: parseInt(series),
        repeticiones: parseInt(repeticiones),
        peso_kg: parseFloat(pesoKg),
        rpe: parseInt(rpe),
        notas_tecnicas: notasTecnicas || null
      }
    ]);
    if (error) alert(error.message);
    else {
      setEjercicio('');
      setPesoKg('');
      setNotasTecnicas('');
      fetchHistorialAlumno(alumnoSeleccionado);
    }
  };

  const publicarComunicado = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from('comunicados').insert([
      {
        alumno_id: destinatarioNota === 'global' ? null : destinatarioNota,
        titulo: tituloNota,
        contenido: contenidoNota
      }
    ]);
    if (error) alert(error.message);
    else {
      setTituloNota('');
      setContenidoNota('');
      fetchCoachData();
    }
  };

  const eliminarComunicado = async (id) => {
    const { error } = await supabase.from('comunicados').delete().eq('id', id);
    if (error) alert(error.message);
    else fetchCoachData();
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2 border-b border-slate-800 pb-4 overflow-x-auto">
        <button
          onClick={() => setActiveTab('agenda')}
          className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${activeTab === 'agenda' ? 'bg-emerald-500 text-slate-950 font-bold' : 'bg-slate-900 text-slate-400 hover:text-white'}`}
        >
          📅 Agenda y Clases ({reservas.length})
        </button>
        <button
          onClick={() => setActiveTab('horarios')}
          className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${activeTab === 'horarios' ? 'bg-emerald-500 text-slate-950 font-bold' : 'bg-slate-900 text-slate-400 hover:text-white'}`}
        >
          ➕ Horarios ({disponibilidad.length})
        </button>
        <button
          onClick={() => setActiveTab('cargas')}
          className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${activeTab === 'cargas' ? 'bg-emerald-500 text-slate-950 font-bold' : 'bg-slate-900 text-slate-400 hover:text-white'}`}
        >
          🏋️‍♂️ Cargas Progresivas
        </button>
        <button
          onClick={() => setActiveTab('notas')}
          className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${activeTab === 'notas' ? 'bg-emerald-500 text-slate-950 font-bold' : 'bg-slate-900 text-slate-400 hover:text-white'}`}
        >
          📢 Notas y Rutinas
        </button>
      </div>

      {activeTab === 'agenda' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h2 className="text-lg font-bold mb-4">Clases Agendadas por Alumnos</h2>
          {reservas.length === 0 ? (
            <p className="text-sm text-slate-400">No hay reservas registradas todavía.</p>
          ) : (
            <div className="space-y-3">
              {reservas.map((r) => (
                <div key={r.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-emerald-400">{r.profiles?.nombre || 'Alumno'}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      📅 {r.disponibilidad?.fecha} | 🕒 {r.disponibilidad?.hora_inicio?.slice(0, 5)} - {r.disponibilidad?.hora_fin?.slice(0, 5)} | 📍 {r.disponibilidad?.ubicacion}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 text-xs font-semibold rounded-full border border-emerald-500/20">
                      {r.estado}
                    </span>
                    <button
                      onClick={() => cancelarReservaCoach(r.id)}
                      className="p-1.5 text-slate-500 hover:text-rose-400 transition-colors"
                      title="Cancelar reserva y liberar horario"
                    >
                      <XCircle className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'horarios' && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-fit">
            <h2 className="text-lg font-bold mb-4">Abrir Nuevo Bloque</h2>
            <form onSubmit={crearDisponibilidad} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Fecha</label>
                <input type="date" required value={nuevaFecha} onChange={(e) => setNuevaFecha(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Hora Inicio</label>
                  <input type="time" required value={horaInicio} onChange={(e) => setHoraInicio(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Hora Fin</label>
                  <input type="time" required value={horaFin} onChange={(e) => setHoraFin(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Ubicación</label>
                <input type="text" required value={ubicacion} onChange={(e) => setUbicacion(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500" />
              </div>
              <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3 rounded-xl transition-all">Publicar Horario</button>
            </form>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <h2 className="text-lg font-bold mb-4">Bloques Publicados</h2>
            {disponibilidad.length === 0 ? (
              <p className="text-sm text-slate-400">No has publicado bloques aún.</p>
            ) : (
              <div className="space-y-3">
                {disponibilidad.map((d) => {
                  const reservado = reservas.find((r) => r.disponibilidad_id === d.id && r.estado === 'confirmada');
                  return (
                    <div key={d.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
                      <div>
                        <p className="font-bold text-sm text-slate-200">{d.fecha} • {d.hora_inicio?.slice(0, 5)} - {d.hora_fin?.slice(0, 5)}</p>
                        <p className="text-xs text-slate-400 mt-1">📍 {d.ubicacion}</p>
                        {reservado ? (
                          <span className="inline-block mt-2 text-xs text-amber-400 font-semibold">Reservado por: {reservado.profiles?.nombre}</span>
                        ) : (
                          <span className="inline-block mt-2 text-xs text-emerald-400">Disponible</span>
                        )}
                      </div>
                      <button
                        onClick={() => eliminarDisponibilidad(d.id)}
                        className="p-2 text-slate-500 hover:text-rose-400 transition-colors"
                        title="Eliminar bloque"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'cargas' && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-fit">
            <h2 className="text-lg font-bold mb-4">Registrar Carga / PR</h2>
            <form onSubmit={registrarCarga} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Alumno</label>
                <select value={alumnoSeleccionado} onChange={(e) => setAlumnoSeleccionado(e.target.value)} required className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500">
                  <option value="">-- Elige un alumno --</option>
                  {alumnos.map(a => <option key={a.id} value={a.id}>{a.nombre}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Ejercicio</label>
                <input type="text" required placeholder="Ej. Prensa 45° o Remo Pendlay" value={ejercicio} onChange={(e) => setEjercicio(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500" />
              </div>
              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Series</label>
                  <input type="number" required value={series} onChange={(e) => setSeries(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-sm focus:outline-none focus:border-emerald-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Reps</label>
                  <input type="number" required value={repeticiones} onChange={(e) => setRepeticiones(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-sm focus:outline-none focus:border-emerald-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Kg</label>
                  <input type="number" step="0.5" required placeholder="160" value={pesoKg} onChange={(e) => setPesoKg(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-sm focus:outline-none focus:border-emerald-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">RPE</label>
                  <input type="number" min="1" max="10" required value={rpe} onChange={(e) => setRpe(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-sm focus:outline-none focus:border-emerald-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Nota técnica (opcional)</label>
                <input type="text" placeholder="Ej. Subir 5 kg la próxima semana" value={notasTecnicas} onChange={(e) => setNotasTecnicas(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500" />
              </div>
              <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3 rounded-xl transition-all">Guardar Marca</button>
            </form>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <h2 className="text-lg font-bold mb-4">Historial del Alumno</h2>
            {!alumnoSeleccionado ? (
              <p className="text-sm text-slate-400">Selecciona un alumno a la izquierda para revisar sus marcas previas.</p>
            ) : historialAlumno.length === 0 ? (
              <p className="text-sm text-slate-400">Este alumno aún no tiene levantamientos registrados.</p>
            ) : (
              <div className="space-y-3 max-h-[450px] overflow-y-auto pr-1">
                {historialAlumno.map((h) => (
                  <div key={h.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-emerald-400">{h.ejercicio}</p>
                      <p className="text-xs text-slate-400 mt-1">📅 {h.fecha} • {h.series}x{h.repeticiones} • RPE {h.rpe}</p>
                      {h.notas_tecnicas && <p className="text-xs text-slate-300 mt-1 italic">"{h.notas_tecnicas}"</p>}
                    </div>
                    <span className="text-lg font-black text-white">{h.peso_kg} kg</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'notas' && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-fit">
            <h2 className="text-lg font-bold mb-4">Enviar Rutina o Aviso</h2>
            <form onSubmit={publicarComunicado} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Destinatario</label>
                <select value={destinatarioNota} onChange={(e) => setDestinatarioNota(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500">
                  <option value="global">📢 Todos los alumnos (Aviso Global)</option>
                  {alumnos.map(a => <option key={a.id} value={a.id}>👤 Solo para: {a.nombre}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Título</label>
                <input type="text" required placeholder="Ej. Rutina Cardio HIIT o Aviso Feriado" value={tituloNota} onChange={(e) => setTituloNota(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500" />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Mensaje / Indicaciones</label>
                <textarea rows="4" required placeholder="Escribe aquí la rutina, tips de alimentación o aviso..." value={contenidoNota} onChange={(e) => setContenidoNota(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500" />
              </div>
              <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2">
                <Send className="w-4 h-4" /> Publicar Nota
              </button>
            </form>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <h2 className="text-lg font-bold mb-4">Notas Publicadas</h2>
            {comunicados.length === 0 ? (
              <p className="text-sm text-slate-400">No has enviado notas todavía.</p>
            ) : (
              <div className="space-y-3">
                {comunicados.map((c) => (
                  <div key={c.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${c.alumno_id ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'}`}>
                          {c.alumno_id ? `Para: ${c.profiles?.nombre}` : 'Global'}
                        </span>
                        <h3 className="font-bold text-slate-100 mt-2">{c.titulo}</h3>
                      </div>
                      <button onClick={() => eliminarComunicado(c.id)} className="text-slate-500 hover:text-rose-400">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm text-slate-400 mt-2 whitespace-pre-line">{c.contenido}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------
// VISTA DEL ALUMNO
// ----------------------------------------------------
function StudentDashboard({ session }) {
  const [activeTab, setActiveTab] = useState('reservar');
  const [disponibilidad, setDisponibilidad] = useState([]);
  const [misReservas, setMisReservas] = useState([]);
  const [miHistorial, setMiHistorial] = useState([]);
  const [misNotas, setMisNotas] = useState([]);

  useEffect(() => {
    fetchStudentData();
  }, []);

  const fetchStudentData = async () => {
    const hoy = new Date().toISOString().split('T')[0];

    const { data: disp } = await supabase
      .from('disponibilidad')
      .select('*')
      .eq('activo', true)
      .gte('fecha', hoy)
      .order('fecha', { ascending: true })
      .order('hora_inicio', { ascending: true });

    const { data: todasReservas } = await supabase.from('reservas').select('disponibilidad_id').eq('estado', 'confirmada');
    const ocupadosIds = new Set((todasReservas || []).map(r => r.disponibilidad_id));

    if (disp) {
      setDisponibilidad(disp.filter(d => !ocupadosIds.has(d.id)));
    }

    const { data: res } = await supabase.from('reservas').select('*, disponibilidad(*)').eq('alumno_id', session.user.id).order('created_at', { ascending: false });
    if (res) setMisReservas(res);

    const { data: hist } = await supabase.from('historial_cargas').select('*').eq('alumno_id', session.user.id).order('fecha', { ascending: false });
    if (hist) setMiHistorial(hist);

    const { data: notas } = await supabase.from('comunicados').select('*').order('created_at', { ascending: false });
    if (notas) setMisNotas(notas);
  };

  const reservarClase = async (disponibilidadId) => {
    const { error } = await supabase.from('reservas').insert([
      { disponibilidad_id: disponibilidadId, alumno_id: session.user.id }
    ]);
    if (error) alert('Este horario ya fue tomado o ya lo reservaste.');
    else {
      alert('¡Clase reservada con éxito!');
      fetchStudentData();
    }
  };

  const cancelarMiReserva = async (reservaId) => {
    if (!confirm('¿Deseas cancelar esta clase? El cupo volverá a quedar disponible.')) return;
    const { error } = await supabase.from('reservas').delete().eq('id', reservaId);
    if (error) alert(error.message);
    else fetchStudentData();
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2 border-b border-slate-800 pb-4 overflow-x-auto">
        <button
          onClick={() => setActiveTab('reservar')}
          className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${activeTab === 'reservar' ? 'bg-emerald-500 text-slate-950 font-bold' : 'bg-slate-900 text-slate-400 hover:text-white'}`}
        >
          🗓️ Reservar Clase
        </button>
        <button
          onClick={() => setActiveTab('mis-reservas')}
          className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${activeTab === 'mis-reservas' ? 'bg-emerald-500 text-slate-950 font-bold' : 'bg-slate-900 text-slate-400 hover:text-white'}`}
        >
          ✅ Mis Reservas ({misReservas.length})
        </button>
        <button
          onClick={() => setActiveTab('progreso')}
          className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${activeTab === 'progreso' ? 'bg-emerald-500 text-slate-950 font-bold' : 'bg-slate-900 text-slate-400 hover:text-white'}`}
        >
          📈 Mi Progreso
        </button>
        <button
          onClick={() => setActiveTab('notas')}
          className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${activeTab === 'notas' ? 'bg-emerald-500 text-slate-950 font-bold' : 'bg-slate-900 text-slate-400 hover:text-white'}`}
        >
          📩 Notas del Coach ({misNotas.length})
        </button>
      </div>

      {activeTab === 'reservar' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h2 className="text-lg font-bold mb-4">Horarios Disponibles</h2>
          {disponibilidad.length === 0 ? (
            <p className="text-sm text-slate-400">No hay horarios libres por ahora. ¡Vuelve más tarde!</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {disponibilidad.map((d) => (
                <div key={d.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
                  <div>
                    <p className="font-bold text-emerald-400">{d.fecha}</p>
                    <p className="text-sm text-slate-300 mt-1">🕒 {d.hora_inicio?.slice(0, 5)} - {d.hora_fin?.slice(0, 5)}</p>
                    <p className="text-xs text-slate-500 mt-1">📍 {d.ubicacion}</p>
                  </div>
                  <button
                    onClick={() => reservarClase(d.id)}
                    className="mt-4 w-full bg-emerald-500/10 hover:bg-emerald-500 hover:text-slate-950 text-emerald-400 font-bold py-2 rounded-lg text-sm border border-emerald-500/20 transition-all"
                  >
                    Agendar Hora
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'mis-reservas' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h2 className="text-lg font-bold mb-4">Mis Clases Agendadas</h2>
          {misReservas.length === 0 ? (
            <p className="text-sm text-slate-400">No tienes reservas activas.</p>
          ) : (
            <div className="space-y-3">
              {misReservas.map((r) => (
                <div key={r.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-emerald-400">{r.disponibilidad?.fecha}</p>
                    <p className="text-xs text-slate-400 mt-1">🕒 {r.disponibilidad?.hora_inicio?.slice(0, 5)} - {r.disponibilidad?.hora_fin?.slice(0, 5)} | 📍 {r.disponibilidad?.ubicacion}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 text-xs font-semibold rounded-full border border-emerald-500/20">
                      Confirmada
                    </span>
                    <button
                      onClick={() => cancelarMiReserva(r.id)}
                      className="px-2.5 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-semibold rounded-lg border border-rose-500/20 transition-colors"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'progreso' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h2 className="text-lg font-bold mb-4">Historial de Cargas y Marcas</h2>
          {miHistorial.length === 0 ? (
            <p className="text-sm text-slate-400">El coach aún no ha registrado cargas en tu historial.</p>
          ) : (
            <div className="space-y-3">
              {miHistorial.map((h) => (
                <div key={h.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-lg text-emerald-400">{h.ejercicio}</p>
                    <p className="text-xs text-slate-400 mt-1">📅 {h.fecha} | Series: {h.series} x Reps: {h.repeticiones} | RPE: {h.rpe}</p>
                    {h.notas_tecnicas && <p className="text-xs text-slate-300 mt-1 italic">"{h.notas_tecnicas}"</p>}
                  </div>
                  <div className="text-right">
                    <span className="text-xl font-black text-white">{h.peso_kg} kg</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'notas' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h2 className="text-lg font-bold mb-4">Rutinas y Comunicados de Carlos</h2>
          {misNotas.length === 0 ? (
            <p className="text-sm text-slate-400">No tienes notas o comunicados nuevos.</p>
          ) : (
            <div className="space-y-3">
              {misNotas.map((n) => (
                <div key={n.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${n.alumno_id ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'}`}>
                      {n.alumno_id ? 'Mensaje Personalizado' : 'Aviso General'}
                    </span>
                    <span className="text-xs text-slate-500">{new Date(n.created_at).toLocaleDateString()}</span>
                  </div>
                  <h3 className="font-bold text-slate-100 mt-2">{n.titulo}</h3>
                  <p className="text-sm text-slate-300 mt-2 whitespace-pre-line">{n.contenido}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}