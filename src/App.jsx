import React, { useState, useEffect, useRef } from 'react';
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
  Award,
  BookOpen,
  Plus,
  Video,
  Inbox,
  Clock,
  TrendingUp,
  Sparkles,
  Trash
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

  // Estado para advertencia de inactividad
  const [showInactivityWarning, setShowInactivityWarning] = useState(false);
  const inactivityTimerRef = useRef(null);
  const warningTimerRef = useRef(null);

  // TIEMPOS DE INACTIVIDAD (Ej: 14 minutos de gracia + 1 minuto de advertencia = 15 mins totales)
  const IDLE_LIMIT_MS = 14 * 60 * 1000; 
  const WARNING_LIMIT_MS = 1 * 60 * 1000;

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

  // ----------------------------------------------------
  // LÓGICA DE DETECCIÓN DE INACTIVIDAD Y AUTOLOGOUT
  // ----------------------------------------------------
  useEffect(() => {
    if (!session) return; // Si no hay sesión, no monitoreamos

    const handleUserActivity = () => {
      // Si estaba activa la advertencia y el usuario tocó la pantalla, la ocultamos
      if (showInactivityWarning) {
        setShowInactivityWarning(false);
      }
      resetInactivityTimers();
    };

    const resetInactivityTimers = () => {
      if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
      if (warningTimerRef.current) clearTimeout(warningTimerRef.current);

      // Iniciar temporizador de advertencia (ej. a los 14 min)
      warningTimerRef.current = setTimeout(() => {
        setShowInactivityWarning(true);
      }, IDLE_LIMIT_MS);

      // Iniciar temporizador definitivo de cierre de sesión (a los 15 min)
      inactivityTimerRef.current = setTimeout(async () => {
        await supabase.auth.signOut();
        setShowInactivityWarning(false);
        alert('🔒 Sesión cerrada automáticamente por inactividad prolongada (Seguridad).');
      }, IDLE_LIMIT_MS + WARNING_LIMIT_MS);
    };

    // Eventos que consideran que el usuario está activo
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    events.forEach((event) => {
      window.addEventListener(event, handleUserActivity);
    });

    resetInactivityTimers();

    return () => {
      if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
      if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
      events.forEach((event) => {
        window.removeEventListener(event, handleUserActivity);
      });
    };
  }, [session, showInactivityWarning]);

  const stayLoggedIn = () => {
    setShowInactivityWarning(false);
  };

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
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-950">
      {/* Pop-up de Advertencia por Inactividad */}
      {showInactivityWarning && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="max-w-md w-full bg-slate-900 border border-amber-500/40 rounded-2xl p-6 shadow-2xl text-center space-y-4">
            <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/20 rounded-full flex items-center justify-center text-amber-400 mx-auto">
              <ShieldCheck className="w-6 h-6 animate-pulse" />
            </div>
            <h3 className="text-lg font-bold text-white">¿Sigues ahí, {profile?.nombre || 'Atleta'}?</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Por motivos de seguridad, tu sesión se cerrará automáticamente en 1 minuto por inactividad.
            </p>
            <button
              onClick={stayLoggedIn}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3 rounded-xl transition-all shadow-lg shadow-emerald-500/20"
            >
              Sí, seguir conectado
            </button>
          </div>
        </div>
      )}

      <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md sticky top-0 z-40 px-4 sm:px-6 py-3.5 flex items-center justify-between shadow-lg shadow-slate-950/50">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCurrentView('app')}>
          <div className="w-10 h-10 sm:w-11 sm:h-11 bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 border border-emerald-500/30 rounded-2xl flex items-center justify-center text-xl sm:text-2xl shadow-inner shrink-0">
            {profile?.avatar || '💪'}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-sm sm:text-base tracking-tight text-white truncate">CoachFit</h1>
              <span className="text-[9px] sm:text-[10px] font-extrabold uppercase px-1.5 sm:px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
                {profile?.rol || 'USER'}
              </span>
            </div>
            <p className="text-xs font-medium text-slate-400 mt-0.5 flex items-center gap-1.5 truncate">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
              <span className="truncate">{profile?.nombre || session.user.email}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setCurrentView(currentView === 'perfil' ? 'app' : 'perfil')}
            className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all border ${currentView === 'perfil' ? 'bg-emerald-500 text-slate-950 border-emerald-500 font-bold shadow-lg shadow-emerald-500/20' : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:bg-slate-800'}`}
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

      <main className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6">
        {currentView === 'perfil' ? (
          <UserProfileSettings session={session} profile={profile} onUpdate={() => fetchProfile(session.user.id)} onBack={() => setCurrentView('app')} />
        ) : (
          profile?.rol === 'coach' ? <CoachDashboard /> : <StudentDashboard session={session} profile={profile} />
        )}
      </main>
    </div>
  );
}

function UserProfileSettings({ session, profile, onUpdate, onBack }) {
  const [nombre, setNombre] = useState(profile?.nombre || '');
  const [telefono, setTelefono] = useState(profile?.telefono || '');
  const [avatar, setAvatar] = useState(profile?.avatar || '💪');
  const [notifClases, setNotifClases] = useState(profile?.notif_clases ?? true);
  const [notifRutinas, setNotifRutinas] = useState(profile?.notif_rutinas ?? true);

  const [nuevaClave, setNuevaClave] = useState('');
  const [toastMessage, setToastMessage] = useState(null);

  const avataresDisponibles = ['💪', '🔥', '⚡', '🏋️‍♂️', '🥊', '🏆', '🚀', '🎯', '👑', '🧊', '🦾'];

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => { setToastMessage(null); }, 3000);
  };

  const guardarPerfil = async (e) => {
    e.preventDefault();
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ nombre, telefono, avatar, notif_clases: notifClases, notif_rutinas: notifRutinas })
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

      <div className="bg-gradient-to-r from-emerald-500/10 via-slate-900 to-slate-900 border border-emerald-500/20 rounded-2xl p-5 sm:p-6 flex items-center gap-4 sm:gap-5 shadow-xl">
        <div className="w-14 h-14 sm:w-16 sm:h-16 bg-slate-950 border border-emerald-500/40 rounded-2xl flex items-center justify-center text-3xl sm:text-4xl shadow-inner shrink-0">
          {avatar}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-lg sm:text-xl font-bold text-white truncate">{nombre || 'Usuario CoachFit'}</h2>
            <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-emerald-500 text-slate-950 rounded-full shrink-0">
              {profile?.rol}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 truncate">{session.user.email}</p>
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

      <div className="bg-slate-900/90 backdrop-blur border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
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
                  className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl text-lg sm:text-xl flex items-center justify-center border transition-all ${avatar === em ? 'bg-emerald-500/20 border-emerald-500 scale-105 shadow-md shadow-emerald-500/10' : 'bg-slate-950 border-slate-800 hover:bg-slate-800'}`}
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

          <button
            type="submit"
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
          >
            <Check className="w-4 h-4" /> Guardar Cambios de Perfil
          </button>
        </form>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// VISTA DEL COACH (ADMIN) CON CANCELACIÓN MASIVA
// ----------------------------------------------------
function CoachDashboard() {
  const [activeTab, setActiveTab] = useState('agenda');
  const [disponibilidad, setDisponibilidad] = useState([]);
  const [reservas, setReservas] = useState([]);
  const [alumnos, setAlumnos] = useState([]);
  const [historialAlumno, setHistorialAlumno] = useState([]);
  const [comunicados, setComunicados] = useState([]);
  const [ejercicios, setEjercicios] = useState([]);

  const [masivoTipo, setMasivoTipo] = useState('rango');
  const [masivoDesde, setMasivoDesde] = useState('');
  const [masivoHasta, setMasivoHasta] = useState('');
  const [masivoDiaSemana, setMasivoDiaSemana] = useState(6);

  const [nuevoNombreEj, setNuevoNombreEj] = useState('');
  const [nuevaCatEj, setNuevaCatEj] = useState('Piernas');
  const [nuevaDescEj, setNuevaDescEj] = useState('');
  const [nuevoVideoEj, setNuevoVideoEj] = useState('');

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

    const { data: ejer } = await supabase.from('ejercicios').select('*').order('nombre', { ascending: true });
    if (ejer) setEjercicios(ejer);
  };

  const fetchHistorialAlumno = async (alumnoId) => {
    const { data } = await supabase.from('historial_cargas').select('*').eq('alumno_id', alumnoId).order('fecha', { ascending: false });
    if (data) setHistorialAlumno(data);
  };

  const crearEjercicioGuia = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from('ejercicios').insert([
      { nombre: nuevoNombreEj, categoria: nuevaCatEj, descripcion: nuevaDescEj, video_url: nuevoVideoEj }
    ]);
    if (error) alert('Error: ' + error.message);
    else {
      alert('¡Ejercicio agregado a la biblioteca!');
      setNuevoNombreEj(''); setNuevaDescEj(''); setNuevoVideoEj('');
      fetchCoachData();
    }
  };

  const eliminarEjercicio = async (id) => {
    if (!confirm('¿Eliminar esta guía?')) return;
    const { error } = await supabase.from('ejercicios').delete().eq('id', id);
    if (error) alert(error.message);
    else fetchCoachData();
  };

  const crearDisponibilidad = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from('disponibilidad').insert([
      { fecha: nuevaFecha, hora_inicio: horaInicio, hora_fin: horaFin, ubicacion }
    ]);
    if (error) alert(error.message);
    else { setNuevaFecha(''); fetchCoachData(); }
  };

  const toggleDiaRecurrente = (diaNum) => {
    setRecDias((prev) => prev.includes(diaNum) ? prev.filter((d) => d !== diaNum) : [...prev, diaNum]);
  };

  const generarBloquesRecurrentes = async (e) => {
    e.preventDefault();
    if (!recInicioFecha || !recFinFecha || recDias.length === 0) {
      alert('Selecciona fechas y días.');
      return;
    }
    const [hStart, mStart] = recHoraDesde.split(':').map(Number);
    const [hEnd, mEnd] = recHoraHasta.split(':').map(Number);
    const minDesde = hStart * 60 + mStart;
    const minHasta = hEnd * 60 + mEnd;
    const dur = parseInt(recDuracionMin, 10);

    const nuevosBloques = [];
    let cursor = new Date(`${recInicioFecha}T00:00:00`);
    const limite = new Date(`${recFinFecha}T00:00:00`);

    while (cursor <= limite) {
      if (recDias.includes(cursor.getDay())) {
        const fechaStr = cursor.toISOString().split('T')[0];
        for (let t = minDesde; t + dur <= minHasta; t += dur) {
          const iniH = String(Math.floor(t / 60)).padStart(2, '0');
          const iniM = String(t % 60).padStart(2, '0');
          const finH = String(Math.floor((t + dur) / 60)).padStart(2, '0');
          const finM = String((t + dur) % 60).padStart(2, '0');
          nuevosBloques.push({ fecha: fechaStr, hora_inicio: `${iniH}:${iniM}`, hora_fin: `${finH}:${finM}`, ubicacion: recUbicacion });
        }
      }
      cursor.setDate(cursor.getDate() + 1);
    }

    if (nuevosBloques.length === 0) return alert('No se generaron bloques.');
    if (!confirm(`Se publicarán ${nuevosBloques.length} bloques. ¿Continuar?`)) return;

    const { error } = await supabase.from('disponibilidad').insert(nuevosBloques);
    if (error) alert(error.message);
    else { alert(`¡Publicados ${nuevosBloques.length} horarios!`); fetchCoachData(); }
  };

  const cancelarHorariosMasivo = async (e) => {
    e.preventDefault();
    if (!masivoDesde || !masivoHasta) {
      alert('Selecciona una fecha de inicio y de fin.');
      return;
    }

    let idsABorrar = [];

    if (masivoTipo === 'rango') {
      idsABorrar = disponibilidad
        .filter((d) => d.fecha >= masivoDesde && d.fecha <= masivoHasta)
        .map((d) => d.id);
    } else {
      idsABorrar = disponibilidad
        .filter((d) => {
          if (d.fecha < masivoDesde || d.fecha > masivoHasta) return false;
          const [y, m, day] = d.fecha.split('-').map(Number);
          const fechaObj = new Date(y, m - 1, day);
          return fechaObj.getDay() === parseInt(masivoDiaSemana, 10);
        })
        .map((d) => d.id);
    }

    if (idsABorrar.length === 0) {
      alert('No se encontraron horarios que coincidan con ese criterio en el rango indicado.');
      return;
    }

    if (!confirm(`⚠️ Vas a eliminar ${idsABorrar.length} bloques de entrenamiento (incluyendo reservas asociadas). ¿Estás seguro?`)) return;

    await supabase.from('reservas').delete().in('disponibilidad_id', idsABorrar);
    const { error } = await supabase.from('disponibilidad').delete().in('id', idsABorrar);

    if (error) {
      alert('Error al cancelar masivamente: ' + error.message);
    } else {
      alert(`¡Listo! Se eliminaron ${idsABorrar.length} bloques correctamente.`);
      setMasivoDesde(''); setMasivoHasta('');
      fetchCoachData();
    }
  };

  const cancelarBloqueCoach = async (disponibilidadId) => {
    if (!confirm('⚠️ ¿Cancelar este bloque? Si hay un alumno inscrito, su reserva se eliminará.')) return;
    await supabase.from('reservas').delete().eq('disponibilidad_id', disponibilidadId);
    const { error } = await supabase.from('disponibilidad').delete().eq('id', disponibilidadId);
    if (error) alert(error.message);
    else { alert('Bloque cancelado y retirado.'); fetchCoachData(); }
  };

  const cancelarReservaCoach = async (reservaId) => {
    if (!confirm('¿Deseas cancelar la reserva de este alumno? El horario volverá a quedar disponible.')) return;
    const { error } = await supabase.from('reservas').delete().eq('id', reservaId);
    if (error) alert(error.message);
    else fetchCoachData();
  };

  const registrarCarga = async (e) => {
    e.preventDefault();
    if (!alumnoSeleccionado) return;
    const { error } = await supabase.from('historial_cargas').insert([
      { alumno_id: alumnoSeleccionado, ejercicio, series: parseInt(series), repeticiones: parseInt(repeticiones), peso_kg: parseFloat(pesoKg), rpe: parseInt(rpe), notas_tecnicas: notasTecnicas || null }
    ]);
    if (error) alert(error.message);
    else { setEjercicio(''); setPesoKg(''); setNotasTecnicas(''); fetchHistorialAlumno(alumnoSeleccionado); }
  };

  const publicarComunicado = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from('comunicados').insert([
      { alumno_id: destinatarioNota === 'global' ? null : destinatarioNota, titulo: tituloNota, contenido: contenidoNota }
    ]);
    if (error) alert(error.message);
    else { setTituloNota(''); setContenidoNota(''); fetchCoachData(); }
  };

  const eliminarComunicado = async (id) => {
    const { error } = await supabase.from('comunicados').delete().eq('id', id);
    if (error) alert(error.message);
    else fetchCoachData();
  };

  const diasSemanaLabels = [
    { num: 1, label: 'Lun' }, { num: 2, label: 'Mar' }, { num: 3, label: 'Mié' },
    { num: 4, label: 'Jue' }, { num: 5, label: 'Vie' }, { num: 6, label: 'Sáb' }, { num: 0, label: 'Dom' }
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-4 shadow-md">
          <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400"><Users className="w-6 h-6" /></div>
          <div><p className="text-xs text-slate-400 uppercase font-semibold">Alumnos</p><p className="text-2xl font-black text-white">{alumnos.length}</p></div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-4 shadow-md">
          <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400"><Calendar className="w-6 h-6" /></div>
          <div><p className="text-xs text-slate-400 uppercase font-semibold">Clases Agendadas</p><p className="text-2xl font-black text-white">{reservas.length}</p></div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-4 shadow-md">
          <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400"><BookOpen className="w-6 h-6" /></div>
          <div><p className="text-xs text-slate-400 uppercase font-semibold">Guías Ejercicios</p><p className="text-2xl font-black text-white">{ejercicios.length}</p></div>
        </div>
      </div>

      <div className="flex gap-2 border-b border-slate-800 pb-3 overflow-x-auto scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0">
        <button onClick={() => setActiveTab('agenda')} className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all shrink-0 ${activeTab === 'agenda' ? 'bg-emerald-500 text-slate-950 font-bold' : 'bg-slate-900 text-slate-400 hover:text-white'}`}>📅 Agenda</button>
        <button onClick={() => setActiveTab('horarios')} className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all shrink-0 ${activeTab === 'horarios' ? 'bg-emerald-500 text-slate-950 font-bold' : 'bg-slate-900 text-slate-400 hover:text-white'}`}>➕ Horarios y Cancelación</button>
        <button onClick={() => setActiveTab('cargas')} className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all shrink-0 ${activeTab === 'cargas' ? 'bg-emerald-500 text-slate-950 font-bold' : 'bg-slate-900 text-slate-400 hover:text-white'}`}>🏋️‍♂️ Cargas</button>
        <button onClick={() => setActiveTab('guias')} className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all shrink-0 ${activeTab === 'guias' ? 'bg-emerald-500 text-slate-950 font-bold' : 'bg-slate-900 text-slate-400 hover:text-white'}`}>📚 Guías Técnicas</button>
        <button onClick={() => setActiveTab('notas')} className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all shrink-0 ${activeTab === 'notas' ? 'bg-emerald-500 text-slate-950 font-bold' : 'bg-slate-900 text-slate-400 hover:text-white'}`}>📢 Notas</button>
      </div>

      {activeTab === 'agenda' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6">
          <h2 className="text-lg font-bold mb-4">Clases Agendadas por Alumnos</h2>
          {reservas.length === 0 ? (
            <div className="text-center py-12 px-4 bg-slate-950/50 border border-slate-800/80 rounded-xl">
              <Inbox className="w-10 h-10 text-slate-600 mx-auto mb-3" />
              <p className="text-sm font-semibold text-slate-300">Aún no hay reservas de alumnos</p>
            </div>
          ) : (
            <div className="space-y-3">
              {reservas.map((r) => (
                <div key={r.id} className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-2xl shrink-0">{r.profiles?.avatar || '👤'}</span>
                    <div className="min-w-0">
                      <p className="font-semibold text-emerald-400 truncate">{r.profiles?.nombre}</p>
                      <p className="text-xs text-slate-400 mt-0.5 truncate">📅 {r.disponibilidad?.fecha} | 🕒 {r.disponibilidad?.hora_inicio?.slice(0, 5)}</p>
                    </div>
                  </div>
                  <button onClick={() => cancelarReservaCoach(r.id)} className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-bold rounded-lg border border-rose-500/20 transition-colors">
                    Cancelar Reserva
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'horarios' && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 space-y-5">
              <h2 className="text-lg font-bold">Publicar Disponibilidad</h2>
              <form onSubmit={generarBloquesRecurrentes} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-slate-400 mb-1">Desde</label>
                    <input type="date" required value={recInicioFecha} onChange={(e) => setRecInicioFecha(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-slate-400 mb-1">Hasta</label>
                    <input type="date" required value={recFinFecha} onChange={(e) => setRecFinFecha(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white" />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase text-slate-400 mb-1.5">Días de la Semana</label>
                  <div className="grid grid-cols-4 sm:flex sm:flex-wrap gap-1.5">
                    {diasSemanaLabels.map((d) => (
                      <button
                        key={d.num}
                        type="button"
                        onClick={() => toggleDiaRecurrente(d.num)}
                        className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all text-center ${recDias.includes(d.num) ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' : 'bg-slate-950 border-slate-800 text-slate-500'}`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] uppercase text-slate-400 mb-1">Inicio</label>
                    <input type="time" required value={recHoraDesde} onChange={(e) => setRecHoraDesde(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white" />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase text-slate-400 mb-1">Fin</label>
                    <input type="time" required value={recHoraHasta} onChange={(e) => setRecHoraHasta(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white" />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase text-slate-400 mb-1">Bloque</label>
                    <select value={recDuracionMin} onChange={(e) => setRecDuracionMin(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white">
                      <option value={60}>60 min</option>
                      <option value={45}>45 min</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase text-slate-400 mb-1">Ubicación</label>
                  <input type="text" required value={recUbicacion} onChange={(e) => setRecUbicacion(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white" />
                </div>

                <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20">
                  <Zap className="w-4 h-4" /> Generar Semana
                </button>
              </form>
            </div>

            <div className="bg-slate-900 border border-rose-500/30 rounded-2xl p-4 sm:p-6 space-y-4">
              <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
                <div className="p-2 bg-rose-500/10 rounded-xl text-rose-400">
                  <Trash className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-rose-400">Cancelación Masiva</h3>
                  <p className="text-xs text-slate-400">Borra múltiples turnos por rango o día</p>
                </div>
              </div>

              <form onSubmit={cancelarHorariosMasivo} className="space-y-4">
                <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
                  <button
                    type="button"
                    onClick={() => setMasivoTipo('rango')}
                    className={`py-2 px-2 rounded-lg text-xs font-bold transition-all ${masivoTipo === 'rango' ? 'bg-rose-500 text-white' : 'text-slate-400 hover:text-white'}`}
                  >
                    📅 Por Rango
                  </button>
                  <button
                    type="button"
                    onClick={() => setMasivoTipo('dia')}
                    className={`py-2 px-2 rounded-lg text-xs font-bold transition-all ${masivoTipo === 'dia' ? 'bg-rose-500 text-white' : 'text-slate-400 hover:text-white'}`}
                  >
                    📆 Por Día Fijo
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-slate-400 mb-1">Desde Fecha</label>
                    <input type="date" required value={masivoDesde} onChange={(e) => setMasivoDesde(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-slate-400 mb-1">Hasta Fecha</label>
                    <input type="date" required value={masivoHasta} onChange={(e) => setMasivoHasta(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white" />
                  </div>
                </div>

                {masivoTipo === 'dia' && (
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-slate-400 mb-1">Seleccionar Día a Cancelar</label>
                    <select value={masivoDiaSemana} onChange={(e) => setMasivoDiaSemana(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white">
                      <option value={1}>Lunes</option>
                      <option value={2}>Martes</option>
                      <option value={3}>Miércoles</option>
                      <option value={4}>Jueves</option>
                      <option value={5}>Viernes</option>
                      <option value={6}>Sábado</option>
                      <option value={0}>Domingo</option>
                    </select>
                  </div>
                )}

                <button type="submit" className="w-full bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 border border-rose-500/40 font-bold py-3 rounded-xl transition-all text-sm flex items-center justify-center gap-2">
                  <Trash2 className="w-4 h-4" /> Ejecutar Cancelación Masiva
                </button>
              </form>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6">
            <h2 className="text-lg font-bold mb-4">Bloques Publicados ({disponibilidad.length})</h2>
            {disponibilidad.length === 0 ? (
              <div className="text-center py-12 px-4 bg-slate-950/50 border border-slate-800/80 rounded-xl">
                <Clock className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                <p className="text-sm font-semibold text-slate-300">No hay horarios publicados</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[720px] overflow-y-auto pr-1">
                {disponibilidad.map((d) => (
                  <div key={d.id} className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2.5">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white truncate">{d.fecha} • {d.hora_inicio?.slice(0, 5)} - {d.hora_fin?.slice(0, 5)}</p>
                      <p className="text-[11px] text-slate-400 truncate">📍 {d.ubicacion}</p>
                    </div>
                    <button onClick={() => cancelarBloqueCoach(d.id)} className="w-full sm:w-auto px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-bold rounded-lg border border-rose-500/20 transition-colors shrink-0 text-center">
                      Cancelar Bloque
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'cargas' && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 h-fit">
            <h2 className="text-lg font-bold mb-4">Registrar Carga / PR</h2>
            <form onSubmit={registrarCarga} className="space-y-4">
              <select value={alumnoSeleccionado} onChange={(e) => setAlumnoSeleccionado(e.target.value)} required className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white">
                <option value="">-- Elige alumno --</option>
                {alumnos.map(a => <option key={a.id} value={a.id}>{a.nombre}</option>)}
              </select>
              <input type="text" required placeholder="Ejercicio (Ej. Prensa 45°)" value={ejercicio} onChange={(e) => setEjercicio(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white" />
              <div className="grid grid-cols-3 gap-2">
                <input type="number" required placeholder="Series" value={series} onChange={(e) => setSeries(e.target.value)} className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-sm text-white" />
                <input type="number" required placeholder="Reps" value={repeticiones} onChange={(e) => setRepeticiones(e.target.value)} className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-sm text-white" />
                <input type="number" step="0.5" required placeholder="Kg" value={pesoKg} onChange={(e) => setPesoKg(e.target.value)} className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-sm text-white" />
              </div>
              <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3 rounded-xl">Guardar</button>
            </form>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6">
            <h2 className="text-lg font-bold mb-4">Historial del Alumno</h2>
            {historialAlumno.length === 0 ? (
              <div className="text-center py-12 px-4 bg-slate-950/50 border border-slate-800/80 rounded-xl">
                <TrendingUp className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                <p className="text-sm font-semibold text-slate-300">Sin marcas registradas</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                {historialAlumno.map((h) => (
                  <div key={h.id} className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex justify-between">
                    <p className="text-sm font-bold text-emerald-400">{h.ejercicio} - {h.peso_kg}kg</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'guias' && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 h-fit space-y-4">
            <h2 className="text-lg font-bold flex items-center gap-2"><Plus className="w-5 h-5 text-emerald-400" /> Crear Guía</h2>
            <form onSubmit={crearEjercicioGuia} className="space-y-4">
              <input type="text" required placeholder="Nombre (Ej. Sentadilla Hack)" value={nuevoNombreEj} onChange={(e) => setNuevoNombreEj(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white" />
              <select value={nuevaCatEj} onChange={(e) => setNuevaCatEj(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white">
                <option value="Piernas">Piernas</option><option value="Espalda">Espalda</option><option value="Pecho">Pecho</option><option value="Hombros">Hombros</option><option value="Brazos">Brazos</option><option value="Core">Core</option>
              </select>
              <textarea rows="3" required placeholder="Instrucciones técnicas..." value={nuevaDescEj} onChange={(e) => setNuevaDescEj(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white" />
              <input type="url" placeholder="Link video YouTube" value={nuevoVideoEj} onChange={(e) => setNuevoVideoEj(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white" />
              <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3 rounded-xl">Publicar Guía</button>
            </form>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6">
            <h2 className="text-lg font-bold mb-4">Catálogo de Guías ({ejercicios.length})</h2>
            {ejercicios.length === 0 ? (
              <div className="text-center py-12 px-4 bg-slate-950/50 border border-slate-800/80 rounded-xl">
                <BookOpen className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                <p className="text-sm font-semibold text-slate-300">Catálogo vacío</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                {ejercicios.map((ex) => (
                  <div key={ex.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400">{ex.categoria}</span>
                      <button onClick={() => eliminarEjercicio(ex.id)} className="text-slate-500 hover:text-rose-400"><Trash2 className="w-4 h-4" /></button>
                    </div>
                    <h3 className="font-bold text-white text-base">{ex.nombre}</h3>
                    <p className="text-xs text-slate-300 whitespace-pre-line">{ex.descripcion}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'notas' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6">
          <h2 className="text-lg font-bold mb-4">Enviar Comunicado</h2>
          <form onSubmit={publicarComunicado} className="space-y-4">
            <input type="text" required placeholder="Título" value={tituloNota} onChange={(e) => setTituloNota(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white" />
            <textarea rows="3" required placeholder="Mensaje..." value={contenidoNota} onChange={(e) => setContenidoNota(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white" />
            <button type="submit" className="w-full bg-emerald-500 text-slate-950 font-bold py-3 rounded-xl">Publicar</button>
          </form>
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------
// VISTA DEL ALUMNO
// ----------------------------------------------------
function StudentDashboard({ session, profile }) {
  const [activeTab, setActiveTab] = useState('reservar');
  const [disponibilidad, setDisponibilidad] = useState([]);
  const [misReservas, setMisReservas] = useState([]);
  const [miHistorial, setMiHistorial] = useState([]);
  const [misNotas, setMisNotas] = useState([]);
  const [ejercicios, setEjercicios] = useState([]);

  useEffect(() => { fetchStudentData(); }, []);

  const fetchStudentData = async () => {
    const hoy = new Date().toISOString().split('T')[0];
    const { data: disp } = await supabase.from('disponibilidad').select('*').eq('activo', true).gte('fecha', hoy);
    const { data: todasRes } = await supabase.from('reservas').select('disponibilidad_id').eq('estado', 'confirmada');
    const ocupadosIds = new Set((todasRes || []).map(r => r.disponibilidad_id));

    if (disp) setDisponibilidad(disp.filter(d => !ocupadosIds.has(d.id)));

    const { data: res } = await supabase.from('reservas').select('*, disponibilidad(*)').eq('alumno_id', session.user.id);
    if (res) setMisReservas(res);

    const { data: hist } = await supabase.from('historial_cargas').select('*').eq('alumno_id', session.user.id);
    if (hist) setMiHistorial(hist);

    const { data: notas } = await supabase.from('comunicados').select('*');
    if (notas) setMisNotas(notas);

    const { data: ejer } = await supabase.from('ejercicios').select('*').order('nombre', { ascending: true });
    if (ejer) setEjercicios(ejer);
  };

  const reservarClase = async (id) => {
    const { error } = await supabase.from('reservas').insert([{ disponibilidad_id: id, alumno_id: session.user.id }]);
    if (error) alert('No se pudo reservar.');
    else { alert('¡Clase reservada con éxito!'); fetchStudentData(); }
  };

  const cancelarMiReserva = async (id) => {
    if (!confirm('⚠️ ¿Deseas cancelar tu asistencia a esta clase? El cupo quedará libre.')) return;
    const { error } = await supabase.from('reservas').delete().eq('id', id);
    if (error) alert(error.message);
    else { alert('Reserva cancelada correctamente.'); fetchStudentData(); }
  };

  const proximaClase = misReservas.length > 0 ? misReservas[0] : null;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-emerald-500/10 via-slate-900 to-slate-900 border border-emerald-500/20 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-2xl shrink-0">{profile?.avatar || '💪'}</span>
            <h2 className="text-lg sm:text-xl font-bold text-white truncate">¡Hola, {profile?.nombre || 'Atleta'}!</h2>
          </div>
          <p className="text-xs text-slate-400">
            {proximaClase ? (
              <span className="text-emerald-400 font-medium">🔔 Recordatorio: Tienes clase agendada el {proximaClase.disponibilidad?.fecha} a las {proximaClase.disponibilidad?.hora_inicio?.slice(0, 5)}.</span>
            ) : (
              'No tienes clases próximas agendadas. ¡Asegura tu cupo de la semana!'
            )}
          </p>
        </div>
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 hidden sm:block shrink-0">
          <Sparkles className="w-6 h-6" />
        </div>
      </div>

      <div className="flex gap-2 border-b border-slate-800 pb-3 overflow-x-auto scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0">
        <button onClick={() => setActiveTab('reservar')} className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all shrink-0 ${activeTab === 'reservar' ? 'bg-emerald-500 text-slate-950 font-bold shadow-lg shadow-emerald-500/20' : 'bg-slate-900 text-slate-400 hover:text-white'}`}>🗓️ Reservar</button>
        <button onClick={() => setActiveTab('mis-reservas')} className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all shrink-0 ${activeTab === 'mis-reservas' ? 'bg-emerald-500 text-slate-950 font-bold shadow-lg shadow-emerald-500/20' : 'bg-slate-900 text-slate-400 hover:text-white'}`}>✅ Mis Clases ({misReservas.length})</button>
        <button onClick={() => setActiveTab('progreso')} className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all shrink-0 ${activeTab === 'progreso' ? 'bg-emerald-500 text-slate-950 font-bold shadow-lg shadow-emerald-500/20' : 'bg-slate-900 text-slate-400 hover:text-white'}`}>📈 Mi Progreso</button>
        <button onClick={() => setActiveTab('guias')} className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all shrink-0 ${activeTab === 'guias' ? 'bg-emerald-500 text-slate-950 font-bold shadow-lg shadow-emerald-500/20' : 'bg-slate-900 text-slate-400 hover:text-white'}`}>📚 Biblioteca</button>
        <button onClick={() => setActiveTab('notas')} className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all shrink-0 ${activeTab === 'notas' ? 'bg-emerald-500 text-slate-950 font-bold shadow-lg shadow-emerald-500/20' : 'bg-slate-900 text-slate-400 hover:text-white'}`}>📩 Notas ({misNotas.length})</button>
      </div>

      {activeTab === 'reservar' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6">
          <h3 className="text-lg font-bold mb-4">Horarios Disponibles para Entrenar</h3>
          {disponibilidad.length === 0 ? (
            <div className="text-center py-16 px-4 bg-slate-950/60 border border-slate-800/80 rounded-2xl space-y-3">
              <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400 mx-auto">
                <Clock className="w-6 h-6 animate-pulse" />
              </div>
              <h4 className="text-base font-bold text-white">No hay horarios publicados todavía</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">Tu coach aún no ha cargado los bloques de entrenamiento. Vuelve a revisar más tarde.</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {disponibilidad.map((d) => (
                <div key={d.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between hover:border-emerald-500/40 transition-all">
                  <div>
                    <p className="font-bold text-emerald-400">{d.fecha}</p>
                    <p className="text-sm text-white mt-1">🕒 {d.hora_inicio?.slice(0, 5)} - {d.hora_fin?.slice(0, 5)}</p>
                    <p className="text-xs text-slate-500 mt-1">📍 {d.ubicacion}</p>
                  </div>
                  <button onClick={() => reservarClase(d.id)} className="mt-4 w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-2.5 rounded-xl text-sm transition-all shadow-md shadow-emerald-500/10">
                    Agendar Hora
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'mis-reservas' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6">
          <h3 className="text-lg font-bold mb-4">Mis Clases Confirmadas</h3>
          {misReservas.length === 0 ? (
            <div className="text-center py-16 px-4 bg-slate-950/60 border border-slate-800/80 rounded-2xl space-y-3">
              <div className="w-12 h-12 bg-indigo-500/10 border border-indigo-500/20 rounded-full flex items-center justify-center text-indigo-400 mx-auto">
                <Calendar className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-white">No tienes clases agendadas</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">Ve a la pestaña "Reservar Clase" y asegura tu espacio para la sesión.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {misReservas.map((r) => (
                <div key={r.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="min-w-0">
                    <p className="font-bold text-emerald-400">{r.disponibilidad?.fecha}</p>
                    <p className="text-xs text-slate-300 mt-1 truncate">🕒 {r.disponibilidad?.hora_inicio?.slice(0, 5)} - {r.disponibilidad?.hora_fin?.slice(0, 5)} | 📍 {r.disponibilidad?.ubicacion}</p>
                  </div>
                  <button onClick={() => cancelarMiReserva(r.id)} className="w-full sm:w-auto px-3.5 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-bold rounded-lg border border-rose-500/20 transition-colors text-center shrink-0">
                    Cancelar Asistencia
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'progreso' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6">
          <h3 className="text-lg font-bold mb-4">Historial de Cargas y Marcas</h3>
          {miHistorial.length === 0 ? (
            <div className="text-center py-16 px-4 bg-slate-950/60 border border-slate-800/80 rounded-2xl space-y-3">
              <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/20 rounded-full flex items-center justify-center text-amber-400 mx-auto">
                <TrendingUp className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-white">Aún no hay registros en tu historial</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">Tu coach irá registrando tus pesos y marcas personales conforme avancemos.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {miHistorial.map((h) => (
                <div key={h.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex justify-between items-center">
                  <div>
                    <p className="font-bold text-lg text-emerald-400">{h.ejercicio}</p>
                    <p className="text-xs text-slate-400 mt-1">📅 {h.fecha} • {h.series}x{h.repeticiones} • RPE {h.rpe}</p>
                  </div>
                  <span className="text-xl font-black text-white">{h.peso_kg} kg</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'guias' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6">
          <h3 className="text-lg font-bold mb-4">Biblioteca de Guías Técnicas</h3>
          {ejercicios.length === 0 ? (
            <div className="text-center py-16 px-4 bg-slate-950/60 border border-slate-800/80 rounded-2xl space-y-3">
              <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400 mx-auto">
                <BookOpen className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-white">No hay guías disponibles</h4>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {ejercicios.map((ex) => (
                <div key={ex.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400">{ex.categoria}</span>
                  <h4 className="font-bold text-white text-base">{ex.nombre}</h4>
                  <p className="text-xs text-slate-300 whitespace-pre-line">{ex.descripcion}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'notas' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6">
          <h3 className="text-lg font-bold mb-4">Notas y Comunicados del Coach</h3>
          {misNotas.length === 0 ? (
            <div className="text-center py-16 px-4 bg-slate-950/60 border border-slate-800/80 rounded-2xl space-y-3">
              <div className="w-12 h-12 bg-indigo-500/10 border border-indigo-500/20 rounded-full flex items-center justify-center text-indigo-400 mx-auto">
                <Inbox className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-white">No tienes mensajes nuevos</h4>
            </div>
          ) : (
            <div className="space-y-3">
              {misNotas.map((n) => (
                <div key={n.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                  <h4 className="font-bold text-white text-base">{n.titulo}</h4>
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