import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import * as XLSX from 'xlsx';
import {
  Dumbbell,
  LogOut,
  Trash2,
  Send,
  KeyRound,
  XCircle,
  CheckCircle2,
  FileSpreadsheet,
  Download,
  Upload,
  Zap,
  Settings,
  User,
  Bell,
  ShieldCheck,
  ArrowLeft,
  Check,
  Calendar,
  Users,
  TrendingUp,
  Award
} from 'lucide-react';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

function parseExcelDate(val) {
  if (!val) return null;
  if (typeof val === 'number') {
    const date = XLSX.SSF.parse_date_code(val);
    if (!date) return null;
    const y = String(date.y).padStart(4, '0');
    const m = String(date.m).padStart(2, '0');
    const d = String(date.d).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  const str = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const parts = str.split(/[\/\-]/);
  if (parts.length === 3) {
    if (parts[2].length === 4) {
      return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
    }
  }
  return str;
}

function parseExcelTime(val) {
  if (val === undefined || val === null || val === '') return null;
  if (typeof val === 'number') {
    const totalMinutes = Math.round(val * 24 * 60);
    const hh = String(Math.floor(totalMinutes / 60) % 24).padStart(2, '0');
    const mm = String(totalMinutes % 60).padStart(2, '0');
    return `${hh}:${mm}`;
  }
  const str = String(val).trim();
  const match = str.match(/^(\d{1,2}):(\d{2})/);
  if (match) {
    return `${match[1].padStart(2, '0')}:${match[2]}`;
  }
  return str;
}

export default function App() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const [authMode, setAuthMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [authError, setAuthError] = useState(null);
  const [authMessage, setAuthMessage] = useState(null);

  const [currentView, setCurrentView] = useState('app');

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
          options: { data: { nombre, telefono, rol: 'alumno', avatar: '💪', notif_clases: true, notif_rutinas: true } }
        });
        if (error) throw error;
        setAuthMessage('¡Cuenta creada con éxito! Ya puedes iniciar sesión.');
        setAuthMode('login');
      } else if (authMode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin
        });
        if (error) throw error;
        setAuthMessage('Te enviamos un enlace a tu correo para restablecer tu contraseña.');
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
      {/* Header Estilizado con Tarjeta de Perfil Profesional */}
      <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md sticky top-0 z-50 px-6 py-3.5 flex items-center justify-between shadow-lg shadow-slate-950/50">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCurrentView('app')}>
          <div className="w-11 h-11 bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 border border-emerald-500/30 rounded-2xl flex items-center justify-center text-2xl shadow-inner">
            {profile?.avatar || '💪'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-base tracking-tight text-white">CoachFit</h1>
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                {profile?.rol || 'USER'}
              </span>
            </div>
            <p className="text-xs font-medium text-slate-400 mt-0.5 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              {profile?.nombre || session.user.email}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setCurrentView(currentView === 'perfil' ? 'app' : 'perfil')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all border ${currentView === 'perfil' ? 'bg-emerald-500 text-slate-950 border-emerald-500 font-bold shadow-lg shadow-emerald-500/20' : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:bg-slate-800'}`}
          >
            <Settings className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">Mi Perfil</span>
          </button>

          <button
            onClick={handleLogout}
            className="p-2.5 bg-slate-900/80 hover:bg-rose-500/10 border border-slate-800 hover:border-rose-500/30 rounded-xl text-slate-400 hover:text-rose-400 transition-colors"
            title="Cerrar sesión"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto p-6">
        {currentView === 'perfil' ? (
          <UserProfileSettings session={session} profile={profile} onUpdate={() => fetchProfile(session.user.id)} onBack={() => setCurrentView('app')} />
        ) : (
          profile?.rol === 'coach' ? <CoachDashboard /> : <StudentDashboard session={session} />
        )}
      </main>
    </div>
  );
}

// ----------------------------------------------------
// VISTA DE CONFIGURACIÓN Y PERFIL DE USUARIO ESTILIZADA
// ----------------------------------------------------
function UserProfileSettings({ session, profile, onUpdate, onBack }) {
  const [nombre, setNombre] = useState(profile?.nombre || '');
  const [telefono, setTelefono] = useState(profile?.telefono || '');
  const [avatar, setAvatar] = useState(profile?.avatar || '💪');
  const [notifClases, setNotifClases] = useState(profile?.notif_clases ?? true);
  const [notifRutinas, setNotifRutinas] = useState(profile?.notif_rutinas ?? true);

  const [nuevaClave, setNuevaClave] = useState('');
  const [toastMessage, setToastMessage] = useState(null);

  const avataresDisponibles = ['💪', '🔥', '⚡', '🏋️‍♂️', '🥊', '🏆', '🚀', '🎯', '👑', '🧊', '🦾', '⚡'];

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const guardarPerfil = async (e) => {
    e.preventDefault();
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          nombre,
          telefono,
          avatar,
          notif_clases: notifClases,
          notif_rutinas: notifRutinas
        })
        .eq('id', session.user.id);

      if (error) throw error;
      showToast('¡Perfil actualizado con éxito!');
      onUpdate();
    } catch (err) {
      alert('Error al actualizar perfil: ' + err.message);
    }
  };

  const cambiarPassword = async (e) => {
    e.preventDefault();
    try {
      const { error } = await supabase.auth.updateUser({ password: nuevaClave });
      if (error) throw error;
      showToast('¡Contraseña modificada correctamente!');
      setNuevaClave('');
    } catch (err) {
      alert('Error al cambiar contraseña: ' + err.message);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 relative pb-12 animate-fadeIn">
      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-emerald-500 text-slate-950 px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 font-bold text-sm">
          <Check className="w-5 h-5 bg-slate-950 text-emerald-400 rounded-full p-0.5" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Tarjeta de Presentación del Perfil Activo */}
      <div className="bg-gradient-to-r from-emerald-500/10 via-slate-900 to-slate-900 border border-emerald-500/20 rounded-2xl p-6 flex items-center gap-5 shadow-xl">
        <div className="w-16 h-16 bg-slate-950 border border-emerald-500/40 rounded-2xl flex items-center justify-center text-4xl shadow-inner shrink-0">
          {avatar}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white">{nombre || 'Usuario CoachFit'}</h2>
            <span className="text-[10px] font-black uppercase px-2.5 py-0.5 bg-emerald-500 text-slate-950 rounded-full">
              {profile?.rol}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">{session.user.email}</p>
          <p className="text-xs text-emerald-400 font-medium mt-1">✨ Miembro activo • Panel personalizado</p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-sm font-semibold flex items-center gap-2 text-slate-300 transition-colors shadow-md"
        >
          <ArrowLeft className="w-4 h-4 text-emerald-400" /> Volver al Panel
        </button>
      </div>

      <div className="bg-slate-900/90 backdrop-blur border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
        <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
          <div className="p-2.5 bg-emerald-500/10 rounded-xl text-emerald-400">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-base">Datos Personales y Avatar</h3>
            <p className="text-xs text-slate-400">Personaliza tu identidad en la plataforma</p>
          </div>
        </div>

        <form onSubmit={guardarPerfil} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Selecciona tu Avatar</label>
            <div className="flex flex-wrap gap-2">
              {avataresDisponibles.map((em) => (
                <button
                  type="button"
                  key={em}
                  onClick={() => setAvatar(em)}
                  className={`w-11 h-11 rounded-xl text-xl flex items-center justify-center border transition-all ${avatar === em ? 'bg-emerald-500/20 border-emerald-500 scale-105 shadow-md shadow-emerald-500/10' : 'bg-slate-950 border-slate-800 hover:bg-slate-800'}`}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Nombre Completo</label>
              <input
                type="text"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">WhatsApp / Teléfono</label>
              <input
                type="tel"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                placeholder="+56 9..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 text-white"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Bell className="w-4 h-4 text-emerald-400" /> Preferencias de Notificaciones
            </h4>
            
            <label className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-800 rounded-xl cursor-pointer hover:border-slate-700 transition-colors">
              <div>
                <p className="text-sm font-medium text-slate-200">Avisos de Clases y Reservas</p>
                <p className="text-xs text-slate-400">Recibir confirmaciones de horarios</p>
              </div>
              <input
                type="checkbox"
                checked={notifClases}
                onChange={(e) => setNotifClases(e.target.checked)}
                className="w-4 h-4 accent-emerald-500 rounded"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-800 rounded-xl cursor-pointer hover:border-slate-700 transition-colors">
              <div>
                <p className="text-sm font-medium text-slate-200">Rutinas y Marcas del Coach</p>
                <p className="text-xs text-slate-400">Avisos de PRs y notas técnicas</p>
              </div>
              <input
                type="checkbox"
                checked={notifRutinas}
                onChange={(e) => setNotifRutinas(e.target.checked)}
                className="w-4 h-4 accent-emerald-500 rounded"
              />
            </label>
          </div>

          <button
            type="submit"
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
          >
            <Check className="w-4 h-4" /> Guardar Cambios de Perfil
          </button>
        </form>
      </div>

      <div className="bg-slate-900/90 backdrop-blur border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center gap-3 mb-4 border-b border-slate-800 pb-3">
          <div className="p-2.5 bg-rose-500/10 rounded-xl text-rose-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-base">Seguridad y Contraseña</h3>
            <p className="text-xs text-slate-400">Actualiza tu clave de acceso</p>
          </div>
        </div>

        <form onSubmit={cambiarPassword} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Nueva Contraseña (mín. 6 caracteres)</label>
            <input
              type="password"
              minLength={6}
              required
              value={nuevaClave}
              onChange={(e) => setNuevaClave(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 text-white"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 rounded-xl text-sm transition-all border border-slate-700"
          >
            Actualizar Contraseña
          </button>
        </form>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// VISTA DEL COACH (ADMIN) CON TARJETAS KPI
// ----------------------------------------------------
function CoachDashboard() {
  const [activeTab, setActiveTab] = useState('agenda');
  const [disponibilidad, setDisponibilidad] = useState([]);
  const [reservas, setReservas] = useState([]);
  const [alumnos, setAlumnos] = useState([]);
  const [historialAlumno, setHistorialAlumno] = useState([]);
  const [comunicados, setComunicados] = useState([]);

  const [modoHorario, setModoHorario] = useState('recurrente');

  const [nuevaFecha, setNuevaFecha] = useState('');
  const [horaInicio, setHoraInicio] = useState('08:00');
  const [horaFin, setHoraFin] = useState('09:00');
  const [ubicacion, setUbicacion] = useState('Gimnasio Edificio');

  const [recInicioFecha, setRecInicioFecha] = useState('');
  const [recFinFecha, setRecFinFecha] = useState('');
  const [recDias, setRecDias] = useState([1, 3, 5]);
  const [recHoraDesde, setRecHoraDesde] = useState('08:00');
  const [recHoraHasta, setRecHoraHasta] = useState('11:00');
  const [recDuracionMin, setRecDuracionMin] = useState(60);
  const [recUbicacion, setRecUbicacion] = useState('Gimnasio Edificio');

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

    const { data: res } = await supabase.from('reservas').select('*, disponibilidad(*), profiles(nombre, telefono, avatar)').order('created_at', { ascending: false });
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

  const toggleDiaRecurrente = (diaNum) => {
    setRecDias((prev) =>
      prev.includes(diaNum) ? prev.filter((d) => d !== diaNum) : [...prev, diaNum]
    );
  };

  const generarBloquesRecurrentes = async (e) => {
    e.preventDefault();
    if (!recInicioFecha || !recFinFecha || recDias.length === 0) {
      alert('Selecciona fecha inicial, fecha final y al menos un día.');
      return;
    }

    const [hStart, mStart] = recHoraDesde.split(':').map(Number);
    const [hEnd, mEnd] = recHoraHasta.split(':').map(Number);
    const minDesde = hStart * 60 + mStart;
    const minHasta = hEnd * 60 + mEnd;
    const dur = parseInt(recDuracionMin, 10);

    if (minHasta <= minDesde || dur <= 0) {
      alert('La hora de término debe ser mayor a la hora de inicio.');
      return;
    }

    const nuevosBloques = [];
    let cursor = new Date(`${recInicioFecha}T00:00:00`);
    const limite = new Date(`${recFinFecha}T00:00:00`);

    while (cursor <= limite) {
      const diaSemana = cursor.getDay();
      if (recDias.includes(diaSemana)) {
        const yyyy = cursor.getFullYear();
        const mm = String(cursor.getMonth() + 1).padStart(2, '0');
        const dd = String(cursor.getDate()).padStart(2, '0');
        const fechaStr = `${yyyy}-${mm}-${dd}`;

        for (let t = minDesde; t + dur <= minHasta; t += dur) {
          const iniH = String(Math.floor(t / 60)).padStart(2, '0');
          const iniM = String(t % 60).padStart(2, '0');
          const finH = String(Math.floor((t + dur) / 60)).padStart(2, '0');
          const finM = String((t + dur) % 60).padStart(2, '0');

          nuevosBloques.push({
            fecha: fechaStr,
            hora_inicio: `${iniH}:${iniM}`,
            hora_fin: `${finH}:${finM}`,
            ubicacion: recUbicacion
          });
        }
      }
      cursor.setDate(cursor.getDate() + 1);
    }

    if (nuevosBloques.length === 0) {
      alert('No se generaron bloques con ese rango.');
      return;
    }

    if (!confirm(`Se van a publicar ${nuevosBloques.length} bloques. ¿Continuar?`)) return;

    const { error } = await supabase.from('disponibilidad').insert(nuevosBloques);
    if (error) alert('Error: ' + error.message);
    else {
      alert(`¡Listo! Se publicaron ${nuevosBloques.length} horarios.`);
      fetchCoachData();
    }
  };

  const descargarPlantillaHorarios = () => {
    const ejemplos = [
      { fecha: '2026-12-07', hora_inicio: '08:00', hora_fin: '09:00', ubicacion: 'Gimnasio Edificio' }
    ];
    const ws = XLSX.utils.json_to_sheet(ejemplos);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Horarios');
    XLSX.writeFile(wb, 'Plantilla_Horarios_CoachFit.xlsx');
  };

  const subirExcelHorarios = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const buffer = await file.arrayBuffer();
      const wb = XLSX.read(buffer);
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws);

      const bloques = rows
        .map((row) => ({
          fecha: parseExcelDate(row.fecha || row.Fecha || row.FECHA),
          hora_inicio: parseExcelTime(row.hora_inicio || row['Hora Inicio'] || row.inicio),
          hora_fin: parseExcelTime(row.hora_fin || row['Hora Fin'] || row.fin),
          ubicacion: String(row.ubicacion || row.Ubicacion || 'Gimnasio Edificio').trim()
        }))
        .filter((b) => b.fecha && b.hora_inicio && b.hora_fin);

      if (bloques.length === 0) {
        alert('No se encontraron filas válidas.');
        return;
      }

      const { error } = await supabase.from('disponibilidad').insert(bloques);
      if (error) throw error;

      alert(`¡Excel cargado! Se publicaron ${bloques.length} horarios.`);
      fetchCoachData();
    } catch (err) {
      alert('Error procesando Excel: ' + err.message);
    } finally {
      e.target.value = '';
    }
  };

  const descargarPlantillaCargas = () => {
    const ejemploAlumno = alumnos[0]?.nombre || 'Alumno Prueba';
    const ejemplos = [
      { alumno: ejemploAlumno, ejercicio: 'Prensa 45°', series: 4, repeticiones: 10, peso_kg: 160, rpe: 8, notas_tecnicas: 'Excelente' }
    ];
    const ws = XLSX.utils.json_to_sheet(ejemplos);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Cargas');
    XLSX.writeFile(wb, 'Plantilla_Cargas_CoachFit.xlsx');
  };

  const subirExcelCargas = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const buffer = await file.arrayBuffer();
      const wb = XLSX.read(buffer);
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws);

      const registros = [];
      for (const row of rows) {
        const nombreAlum = String(row.alumno || row.Alumno || '').trim().toLowerCase();
        const match = alumnos.find((a) => a.nombre?.toLowerCase().includes(nombreAlum));
        if (!match) continue;

        registros.push({
          alumno_id: match.id,
          ejercicio: String(row.ejercicio || row.Ejercicio || '').trim(),
          series: parseInt(row.series || row.Series || 4, 10),
          repeticiones: parseInt(row.repeticiones || row.Repeticiones || 10, 10),
          peso_kg: parseFloat(row.peso_kg || row.Peso || row.kg || 0),
          rpe: parseInt(row.rpe || row.RPE || 8, 10),
          notas_tecnicas: row.notas_tecnicas || row.Notas || null
        });
      }

      if (registros.length === 0) {
        alert('No se pudo asociar ningún alumno.');
        return;
      }

      const { error } = await supabase.from('historial_cargas').insert(registros);
      if (error) throw error;

      alert(`¡Se cargaron ${registros.length} registros de cargas!`);
      if (alumnoSeleccionado) fetchHistorialAlumno(alumnoSeleccionado);
    } catch (err) {
      alert('Error cargando Excel: ' + err.message);
    } finally {
      e.target.value = '';
    }
  };

  const eliminarDisponibilidad = async (id) => {
    const { error } = await supabase.from('disponibilidad').delete().eq('id', id);
    if (error) alert(error.message);
    else fetchCoachData();
  };

  const cancelarReservaCoach = async (reservaId) => {
    if (!confirm('¿Cancelar reserva y liberar bloque?')) return;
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

  const diasSemanaLabels = [
    { num: 1, label: 'Lun' },
    { num: 2, label: 'Mar' },
    { num: 3, label: 'Mié' },
    { num: 4, label: 'Jue' },
    { num: 5, label: 'Vie' },
    { num: 6, label: 'Sáb' },
    { num: 0, label: 'Dom' }
  ];

  return (
    <div className="space-y-6">
      {/* Tarjetas de Métricas KPI en la parte superior */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-4 shadow-md">
          <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 uppercase font-semibold">Alumnos Registrados</p>
            <p className="text-2xl font-black text-white">{alumnos.length}</p>
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-4 shadow-md">
          <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 uppercase font-semibold">Clases Agendadas</p>
            <p className="text-2xl font-black text-white">{reservas.length}</p>
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-4 shadow-md">
          <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 uppercase font-semibold">Horarios Libres</p>
            <p className="text-2xl font-black text-white">{disponibilidad.length}</p>
          </div>
        </div>
      </div>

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
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{r.profiles?.avatar || '👤'}</span>
                    <div>
                      <p className="font-semibold text-emerald-400">{r.profiles?.nombre || 'Alumno'}</p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        📅 {r.disponibilidad?.fecha} | 🕒 {r.disponibilidad?.hora_inicio?.slice(0, 5)} - {r.disponibilidad?.hora_fin?.slice(0, 5)} | 📍 {r.disponibilidad?.ubicacion}
                      </p>
                    </div>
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
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-fit space-y-5">
            <div>
              <h2 className="text-lg font-bold mb-3">Publicar Disponibilidad</h2>
              <div className="grid grid-cols-3 gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => setModoHorario('recurrente')}
                  className={`py-2 px-2 rounded-lg text-xs font-bold transition-all ${modoHorario === 'recurrente' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'}`}
                >
                  ⚡ Semana Tipo
                </button>
                <button
                  type="button"
                  onClick={() => setModoHorario('excel')}
                  className={`py-2 px-2 rounded-lg text-xs font-bold transition-all ${modoHorario === 'excel' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'}`}
                >
                  📊 Subir Excel
                </button>
                <button
                  type="button"
                  onClick={() => setModoHorario('manual')}
                  className={`py-2 px-2 rounded-lg text-xs font-bold transition-all ${modoHorario === 'manual' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'}`}
                >
                  ✍️ Manual (1)
                </button>
              </div>
            </div>

            {modoHorario === 'recurrente' && (
              <form onSubmit={generarBloquesRecurrentes} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-slate-400 mb-1">Desde Fecha</label>
                    <input type="date" required value={recInicioFecha} onChange={(e) => setRecInicioFecha(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-emerald-500 text-white" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-slate-400 mb-1">Hasta Fecha</label>
                    <input type="date" required value={recFinFecha} onChange={(e) => setRecFinFecha(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-emerald-500 text-white" />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase text-slate-400 mb-1.5">Días de la Semana</label>
                  <div className="flex flex-wrap gap-1.5">
                    {diasSemanaLabels.map((d) => {
                      const active = recDias.includes(d.num);
                      return (
                        <button
                          key={d.num}
                          type="button"
                          onClick={() => toggleDiaRecurrente(d.num)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${active ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' : 'bg-slate-950 border-slate-800 text-slate-500'}`}
                        >
                          {d.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-slate-400 mb-1">Inicio</label>
                    <input type="time" required value={recHoraDesde} onChange={(e) => setRecHoraDesde(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2.5 text-sm focus:outline-none focus:border-emerald-500 text-white" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-slate-400 mb-1">Término</label>
                    <input type="time" required value={recHoraHasta} onChange={(e) => setRecHoraHasta(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2.5 text-sm focus:outline-none focus:border-emerald-500 text-white" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-slate-400 mb-1">Bloque</label>
                    <select value={recDuracionMin} onChange={(e) => setRecDuracionMin(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2 py-2.5 text-sm focus:outline-none focus:border-emerald-500 text-white">
                      <option value={45}>45 min</option>
                      <option value={60}>60 min</option>
                      <option value={90}>90 min</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase text-slate-400 mb-1">Ubicación</label>
                  <input type="text" required value={recUbicacion} onChange={(e) => setRecUbicacion(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 text-white" />
                </div>

                <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2">
                  <Zap className="w-4 h-4" /> Generar Bloques Automáticos
                </button>
              </form>
            )}

            {modoHorario === 'excel' && (
              <div className="space-y-4">
                <p className="text-xs text-slate-400 leading-relaxed">
                  Descarga la plantilla Excel, rellena tus bloques y súbela aquí para cargarlos masivamente.
                </p>

                <button
                  type="button"
                  onClick={descargarPlantillaHorarios}
                  className="w-full bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <Download className="w-4 h-4 text-emerald-400" /> Descargar Plantilla Excel (.xlsx)
                </button>

                <label className="block w-full cursor-pointer bg-emerald-500/10 hover:bg-emerald-500/20 border-2 border-dashed border-emerald-500/40 rounded-xl p-6 text-center transition-all">
                  <Upload className="w-7 h-7 text-emerald-400 mx-auto mb-2" />
                  <span className="block text-sm font-bold text-emerald-400">Seleccionar archivo Excel o CSV</span>
                  <input type="file" accept=".xlsx,.xls,.csv" onChange={subirExcelHorarios} className="hidden" />
                </label>
              </div>
            )}

            {modoHorario === 'manual' && (
              <form onSubmit={crearDisponibilidad} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Fecha</label>
                  <input type="date" required value={nuevaFecha} onChange={(e) => setNuevaFecha(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 text-white" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Hora Inicio</label>
                    <input type="time" required value={horaInicio} onChange={(e) => setHoraInicio(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 text-white" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Hora Fin</label>
                    <input type="time" required value={horaFin} onChange={(e) => setHoraFin(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 text-white" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Ubicación</label>
                  <input type="text" required value={ubicacion} onChange={(e) => setUbicacion(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 text-white" />
                </div>
                <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3 rounded-xl transition-all">Publicar Horario</button>
              </form>
            )}
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <h2 className="text-lg font-bold mb-4">Bloques Publicados ({disponibilidad.length})</h2>
            {disponibilidad.length === 0 ? (
              <p className="text-sm text-slate-400">No has publicado bloques aún.</p>
            ) : (
              <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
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
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-fit space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold">Registrar Carga / PR</h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={descargarPlantillaCargas}
                  className="px-2.5 py-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-300 flex items-center gap-1"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" /> Plantilla
                </button>
                <label className="cursor-pointer px-2.5 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-lg text-xs font-bold text-emerald-400 flex items-center gap-1">
                  <Upload className="w-3.5 h-3.5" /> Subir Excel
                  <input type="file" accept=".xlsx,.xls,.csv" onChange={subirExcelCargas} className="hidden" />
                </label>
              </div>
            </div>

            <form onSubmit={registrarCarga} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Alumno</label>
                <select value={alumnoSeleccionado} onChange={(e) => setAlumnoSeleccionado(e.target.value)} required className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 text-white">
                  <option value="">-- Elige un alumno --</option>
                  {alumnos.map(a => <option key={a.id} value={a.id}>{a.nombre}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Ejercicio</label>
                <input type="text" required placeholder="Ej. Prensa 45°" value={ejercicio} onChange={(e) => setEjercicio(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 text-white" />
              </div>
              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Series</label>
                  <input type="number" required value={series} onChange={(e) => setSeries(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-sm focus:outline-none focus:border-emerald-500 text-white" />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Reps</label>
                  <input type="number" required value={repeticiones} onChange={(e) => setRepeticiones(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-sm focus:outline-none focus:border-emerald-500 text-white" />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Kg</label>
                  <input type="number" step="0.5" required placeholder="160" value={pesoKg} onChange={(e) => setPesoKg(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-sm focus:outline-none focus:border-emerald-500 text-white" />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">RPE</label>
                  <input type="number" min="1" max="10" required value={rpe} onChange={(e) => setRpe(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-sm focus:outline-none focus:border-emerald-500 text-white" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Nota técnica (opcional)</label>
                <input type="text" placeholder="Ej. Subir 5 kg la próxima semana" value={notasTecnicas} onChange={(e) => setNotasTecnicas(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 text-white" />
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
                <select value={destinatarioNota} onChange={(e) => setDestinatarioNota(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 text-white">
                  <option value="global">📢 Todos los alumnos (Aviso Global)</option>
                  {alumnos.map(a => <option key={a.id} value={a.id}>👤 Solo para: {a.nombre}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Título</label>
                <input type="text" required placeholder="Ej. Rutina Cardio HIIT" value={tituloNota} onChange={(e) => setTituloNota(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 text-white" />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Mensaje / Indicaciones</label>
                <textarea rows="4" required placeholder="Escribe aquí la rutina..." value={contenidoNota} onChange={(e) => setContenidoNota(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 text-white" />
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