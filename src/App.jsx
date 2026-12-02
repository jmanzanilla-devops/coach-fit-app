import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createClient } from '@supabase/supabase-js';
import * as XLSX from 'xlsx';
import {
  Dumbbell,
  LogOut,
  Trash2,
  Send,
  KeyRound,
  CheckCircle2,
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
  BookOpen,
  Video,
  Inbox,
  Clock,
  TrendingUp,
  Trash,
  Search,
  MapPin,
  Flame,
  Trophy,
  ChevronRight,
  Activity,
  AlertCircle,
  Calculator,
  MessageSquarePlus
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
  if (parts.length === 3 && parts[2].length === 4) {
    return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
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
  if (match) return `${match[1].padStart(2, '0')}:${match[2]}`;
  return str;
}

function formatFechaBonita(fechaStr) {
  if (!fechaStr) return '';
  const [y, m, d] = fechaStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('es-CL', { weekday: 'short', day: 'numeric', month: 'short' });
}

// ----------------------------------------------------
// CALCULADORA DE DISCOS EN BARRA OLÍMPICA
// ----------------------------------------------------
function PlateCalculator() {
  const [pesoObjetivo, setPesoObjetivo] = useState(100);
  const [pesoBarra, setPesoBarra] = useState(20);

  const discosPorLado = useMemo(() => {
    const objetivo = parseFloat(pesoObjetivo) || 0;
    const barra = parseFloat(pesoBarra) || 0;
    if (objetivo <= barra) return [];

    let restantePorLado = (objetivo - barra) / 2;
    const disponibles = [25, 20, 15, 10, 5, 2.5, 1.25];
    const resultado = [];

    for (const disco of disponibles) {
      const cantidad = Math.floor(restantePorLado / disco + 0.0001);
      if (cantidad > 0) {
        resultado.push({ peso: disco, cantidad });
        restantePorLado = +(restantePorLado - cantidad * disco).toFixed(2);
      }
    }
    return resultado;
  }, [pesoObjetivo, pesoBarra]);

  const colorDisco = (kg) => {
    if (kg === 25) return 'bg-rose-500 text-white border-rose-400';
    if (kg === 20) return 'bg-blue-500 text-white border-blue-400';
    if (kg === 15) return 'bg-amber-400 text-slate-950 border-amber-300';
    if (kg === 10) return 'bg-emerald-500 text-slate-950 border-emerald-400';
    return 'bg-slate-700 text-white border-slate-500';
  };

  return (
    <div className="bg-slate-900/75 backdrop-blur-xl border border-white/10 rounded-3xl p-5 space-y-4 shadow-xl">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-cyan-400 flex items-center gap-1.5">
            <Calculator className="w-3.5 h-3.5" /> Utilidad de Gimnasio
          </span>
          <h4 className="text-base font-black text-white mt-0.5">Calculadora de Discos</h4>
        </div>
        <select
          value={pesoBarra}
          onChange={(e) => setPesoBarra(Number(e.target.value))}
          className="bg-slate-950 border border-white/10 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-300 focus:outline-none focus:border-emerald-500"
        >
          <option value={20}>Barra 20 kg</option>
          <option value={15}>Barra 15 kg</option>
          <option value={10}>Barra 10 kg</option>
          <option value={0}>Sin barra (Prensa)</option>
        </select>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex-1">
          <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Peso Total Objetivo (kg)</label>
          <input
            type="number"
            step="2.5"
            min="0"
            value={pesoObjetivo}
            onChange={(e) => setPesoObjetivo(e.target.value)}
            className="w-full bg-slate-950/90 border border-white/10 rounded-2xl px-4 py-2.5 text-lg font-black text-emerald-400 focus:outline-none focus:border-emerald-500"
          />
        </div>
        <div className="flex gap-1.5 pt-5">
          {[60, 100, 140, 160].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setPesoObjetivo(preset)}
              className="px-2.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 hover:border-emerald-500/40 text-xs font-bold text-slate-300"
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-slate-950/80 border border-white/5 rounded-2xl p-3.5">
        <p className="text-[11px] font-bold uppercase text-slate-400 mb-2.5">Cargar por cada lado:</p>
        {discosPorLado.length === 0 ? (
          <p className="text-xs text-slate-500">Solo la barra vacía ({pesoBarra} kg) o peso menor al mínimo.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {discosPorLado.map((d) => (
              <div
                key={d.peso}
                className={`px-3 py-1.5 rounded-xl border text-xs font-black flex items-center gap-1.5 shadow-sm ${colorDisco(d.peso)}`}
              >
                <span>{d.cantidad}x</span>
                <span>{d.peso} kg</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ----------------------------------------------------
// GRÁFICO SVG INTERACTIVO DE PROGRESO DE FUERZA
// ----------------------------------------------------
function ProgressChart({ records }) {
  const ejerciciosUnicos = useMemo(() => {
    return [...new Set(records.map((r) => r.ejercicio))];
  }, [records]);

  const [selectedEx, setSelectedEx] = useState('');

  useEffect(() => {
    if (ejerciciosUnicos.length > 0 && !ejerciciosUnicos.includes(selectedEx)) {
      setSelectedEx(ejerciciosUnicos[0]);
    }
  }, [ejerciciosUnicos, selectedEx]);

  const datosFiltrados = useMemo(() => {
    return records
      .filter((r) => r.ejercicio === selectedEx)
      .slice()
      .reverse();
  }, [records, selectedEx]);

  if (records.length === 0) return null;

  const maxPeso = Math.max(...datosFiltrados.map((d) => Number(d.peso_kg) || 0), 1);
  const minPeso = Math.min(...datosFiltrados.map((d) => Number(d.peso_kg) || 0));

  const width = 520;
  const height = 160;
  const padX = 28;
  const padY = 26;

  const points = datosFiltrados.map((item, idx) => {
    const x =
      datosFiltrados.length === 1
        ? width / 2
        : padX + (idx / (datosFiltrados.length - 1)) * (width - padX * 2);
    const range = maxPeso - minPeso || 10;
    const normalized = (Number(item.peso_kg) - minPeso) / range;
    const y =
      datosFiltrados.length === 1
        ? height / 2
        : height - padY - normalized * (height - padY * 2);
    return { x, y, peso: item.peso_kg, fecha: item.fecha };
  });

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPoints =
    points.length > 1
      ? `${points[0].x},${height - 8} ${polylinePoints} ${points[points.length - 1].x},${height - 8}`
      : '';

  return (
    <div className="bg-gradient-to-br from-slate-900/90 via-slate-900/70 to-emerald-950/20 border border-white/10 rounded-3xl p-5 space-y-4 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5" /> Curva de Fuerza
          </span>
          <h4 className="text-base font-black text-white mt-0.5">Evolución de Cargas</h4>
        </div>

        <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 px-3 py-1.5 rounded-2xl">
          <Trophy className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-bold text-amber-300">PR: {maxPeso} kg</span>
        </div>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {ejerciciosUnicos.map((ex) => (
          <button
            key={ex}
            type="button"
            onClick={() => setSelectedEx(ex)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              selectedEx === ex
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'bg-slate-950/80 text-slate-400 hover:text-white border border-white/5'
            }`}
          >
            {ex}
          </button>
        ))}
      </div>

      <div className="bg-slate-950/70 border border-white/5 rounded-2xl p-3 overflow-hidden">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-40 overflow-visible">
          <defs>
            <linearGradient id="emeraldGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          <line x1={padX} y1={padY} x2={width - padX} y2={padY} stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
          <line x1={padX} y1={height / 2} x2={width - padX} y2={height / 2} stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
          <line x1={padX} y1={height - padY} x2={width - padX} y2={height - padY} stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />

          {areaPoints && <polygon points={areaPoints} fill="url(#emeraldGlow)" />}

          {points.length > 1 && (
            <polyline
              fill="none"
              stroke="#10b981"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={polylinePoints}
            />
          )}

          {points.map((p, i) => (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r="6" fill="#020617" stroke="#10b981" strokeWidth="3" />
              <text x={p.x} y={p.y - 12} textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="bold">
                {p.peso}kg
              </text>
              <text x={p.x} y={height - 2} textAnchor="middle" fill="#64748b" fontSize="9">
                {p.fecha?.slice(5)}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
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
  const [globalToast, setGlobalToast] = useState(null);

  const [showInactivityWarning, setShowInactivityWarning] = useState(false);
  const inactivityTimerRef = useRef(null);
  const warningTimerRef = useRef(null);
  const IDLE_LIMIT_MS = 14 * 60 * 1000;
  const WARNING_LIMIT_MS = 1 * 60 * 1000;

  const notify = (msg, type = 'success') => {
    setGlobalToast({ msg, type });
    setTimeout(() => setGlobalToast(null), 3200);
  };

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

  useEffect(() => {
    if (!session) return;

    const handleUserActivity = () => {
      if (showInactivityWarning) setShowInactivityWarning(false);
      resetInactivityTimers();
    };

    const resetInactivityTimers = () => {
      if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
      if (warningTimerRef.current) clearTimeout(warningTimerRef.current);

      warningTimerRef.current = setTimeout(() => {
        setShowInactivityWarning(true);
      }, IDLE_LIMIT_MS);

      inactivityTimerRef.current = setTimeout(async () => {
        await supabase.auth.signOut();
        setShowInactivityWarning(false);
        notify('Sesión cerrada automáticamente por inactividad.', 'warning');
      }, IDLE_LIMIT_MS + WARNING_LIMIT_MS);
    };

    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    events.forEach((ev) => window.addEventListener(ev, handleUserActivity));
    resetInactivityTimers();

    return () => {
      if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
      if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
      events.forEach((ev) => window.removeEventListener(ev, handleUserActivity));
    };
  }, [session, showInactivityWarning]);

  const fetchProfile = async (userId) => {
    try {
      const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single();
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
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin });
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
      notify('¡Contraseña actualizada correctamente!');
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
      <div className="min-h-screen bg-[#050811] flex items-center justify-center text-white font-sans">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-3xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Dumbbell className="w-8 h-8 text-emerald-400 animate-bounce" />
          </div>
          <span className="text-xs font-black tracking-widest uppercase text-slate-400">CC Athletics</span>
        </div>
      </div>
    );
  }

  if (authMode === 'recovery') {
    return (
      <div className="min-h-screen bg-[#050811] flex items-center justify-center p-4 text-slate-100 font-sans relative overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-md w-full bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl relative z-10">
          <div className="text-center mb-6">
            <div className="inline-flex p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-400 mb-3">
              <KeyRound className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-black tracking-tight">Nueva Contraseña</h1>
            <p className="text-xs text-slate-400 mt-1">Configura tu nueva clave en CC Athletics</p>
          </div>
          {authError && <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-xl">{authError}</div>}
          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <input
              type="password"
              minLength={6}
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Nueva clave (mín. 6 caracteres)"
              className="w-full bg-slate-950/90 border border-white/10 rounded-2xl px-4 py-3.5 text-sm focus:outline-none focus:border-emerald-500"
            />
            <button type="submit" className="w-full bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-black py-3.5 rounded-2xl shadow-lg shadow-emerald-500/25">
              Guardar Nueva Clave
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-[#050811] flex items-center justify-center p-4 text-slate-100 font-sans relative overflow-hidden">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-md w-full bg-slate-900/75 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl relative z-10">
          <div className="text-center mb-8">
            <div className="inline-flex p-4 bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border border-emerald-500/30 rounded-3xl text-emerald-400 mb-4 shadow-lg shadow-emerald-500/10">
              <Dumbbell className="w-9 h-9" />
            </div>
            <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-white via-emerald-200 to-slate-400 bg-clip-text text-transparent">
              CC Athletics
            </h1>
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400/80 mt-1">
              Carlos Curinao • Performance
            </p>
            <p className="text-xs font-medium text-slate-400 mt-2">
              {authMode === 'login' && 'Ingresa a tu panel de entrenamiento'}
              {authMode === 'signup' && 'Únete al equipo y registra tus marcas'}
              {authMode === 'forgot' && 'Recupera el acceso a tu cuenta'}
            </p>
          </div>

          {authError && (
            <div className="mb-4 p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs rounded-2xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{authError}</span>
            </div>
          )}

          {authMessage && (
            <div className="mb-4 p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs rounded-2xl flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-400" />
              <span>{authMessage}</span>
            </div>
          )}

          <form onSubmit={handleAuth} className="space-y-4">
            {authMode === 'signup' && (
              <>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Nombre Completo</label>
                  <input
                    type="text"
                    required
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ej. Andrés Manzanilla"
                    className="w-full bg-slate-950/80 border border-white/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">WhatsApp (Opcional)</label>
                  <input
                    type="tel"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                    placeholder="+56 9 1234 5678"
                    className="w-full bg-slate-950/80 border border-white/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Correo Electrónico</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="atleta@correo.com"
                className="w-full bg-slate-950/80 border border-white/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>

            {authMode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">Contraseña</label>
                  {authMode === 'login' && (
                    <button
                      type="button"
                      onClick={() => { setAuthMode('forgot'); setAuthError(null); setAuthMessage(null); }}
                      className="text-xs font-semibold text-emerald-400 hover:text-emerald-300"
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
                  className="w-full bg-slate-950/80 border border-white/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black py-3.5 rounded-2xl transition-all shadow-lg shadow-emerald-500/25 active:scale-[0.98]"
            >
              {authMode === 'login' && 'Entrar a Entrenar'}
              {authMode === 'signup' && 'Crear Cuenta'}
              {authMode === 'forgot' && 'Enviar Enlace'}
            </button>
          </form>

          <div className="text-center mt-6 pt-5 border-t border-white/5">
            {authMode === 'login' ? (
              <button
                onClick={() => { setAuthMode('signup'); setAuthError(null); setAuthMessage(null); }}
                className="text-xs font-medium text-slate-400 hover:text-emerald-400 transition-colors"
              >
                ¿Eres alumno nuevo? <span className="text-emerald-400 font-bold underline">Regístrate aquí</span>
              </button>
            ) : (
              <button
                onClick={() => { setAuthMode('login'); setAuthError(null); setAuthMessage(null); }}
                className="text-xs font-medium text-slate-400 hover:text-emerald-400 transition-colors"
              >
                ← Volver al inicio de sesión
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050811] text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-950 relative overflow-x-hidden pb-24 sm:pb-8">
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[650px] h-64 bg-emerald-500/10 rounded-full blur-[110px] pointer-events-none z-0" />

      {globalToast && (
        <div className="fixed top-20 right-4 sm:right-8 z-50 bg-slate-900/95 backdrop-blur-xl border border-emerald-500/40 text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 text-xs font-bold">
          <div className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0">
            <Check className="w-4 h-4 stroke-[3]" />
          </div>
          <span>{globalToast.msg}</span>
        </div>
      )}

      {showInactivityWarning && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-slate-900 border border-amber-500/40 rounded-3xl p-6 shadow-2xl text-center space-y-4">
            <div className="w-14 h-14 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-center text-amber-400 mx-auto">
              <ShieldCheck className="w-7 h-7 animate-pulse" />
            </div>
            <h3 className="text-lg font-black text-white">¿Sigues ahí, {profile?.nombre || 'Atleta'}?</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Por seguridad, cerraremos tu sesión en 1 minuto por inactividad.
            </p>
            <button
              onClick={() => setShowInactivityWarning(false)}
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-black py-3 rounded-2xl shadow-lg shadow-emerald-500/20"
            >
              Mantener Sesión Activa
            </button>
          </div>
        </div>
      )}

      <header className="border-b border-white/10 bg-[#050811]/80 backdrop-blur-xl sticky top-0 z-40 px-4 sm:px-6 py-3.5">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setCurrentView('app')}>
            <div className="w-11 h-11 bg-gradient-to-br from-emerald-500/25 to-cyan-500/10 border border-emerald-500/30 rounded-2xl flex items-center justify-center text-2xl shadow-inner group-hover:scale-105 transition-transform">
              {profile?.avatar || '💪'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-black text-base tracking-tight text-white">CC Athletics</h1>
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  {profile?.rol || 'USER'}
                </span>
              </div>
              <p className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                {profile?.nombre || session.user.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentView(currentView === 'perfil' ? 'app' : 'perfil')}
              className={`px-3.5 py-2 rounded-2xl text-xs font-bold flex items-center gap-2 transition-all border ${
                currentView === 'perfil'
                  ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg shadow-emerald-500/20'
                  : 'bg-slate-900/80 text-slate-200 border-white/10 hover:border-emerald-500/40'
              }`}
            >
              <Settings className={`w-4 h-4 ${currentView === 'perfil' ? 'text-slate-950' : 'text-emerald-400'}`} />
              <span>Mi Perfil</span>
            </button>

            <button
              onClick={handleLogout}
              className="p-2.5 bg-slate-900/80 hover:bg-rose-500/15 border border-white/10 hover:border-rose-500/30 rounded-2xl text-slate-400 hover:text-rose-400 transition-colors"
              title="Cerrar sesión"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 pt-6 relative z-10">
        {currentView === 'perfil' ? (
          <UserProfileSettings
            session={session}
            profile={profile}
            onUpdate={() => fetchProfile(session.user.id)}
            onBack={() => setCurrentView('app')}
            notify={notify}
          />
        ) : profile?.rol === 'coach' ? (
          <CoachDashboard notify={notify} />
        ) : (
          <StudentDashboard session={session} profile={profile} notify={notify} />
        )}
      </main>
    </div>
  );
}

// ----------------------------------------------------
// PERFIL Y CONFIGURACIÓN
// ----------------------------------------------------
function UserProfileSettings({ session, profile, onUpdate, onBack, notify }) {
  const [nombre, setNombre] = useState(profile?.nombre || '');
  const [telefono, setTelefono] = useState(profile?.telefono || '');
  const [avatar, setAvatar] = useState(profile?.avatar || '💪');
  const [notifClases, setNotifClases] = useState(profile?.notif_clases ?? true);
  const [notifRutinas, setNotifRutinas] = useState(profile?.notif_rutinas ?? true);
  const [nuevaClave, setNuevaClave] = useState('');

  const avataresDisponibles = ['💪', '🔥', '⚡', '🏋️‍♂️', '🥊', '🏆', '🚀', '🎯', '👑', '🧊', '🦾', '🦁'];

  const guardarPerfil = async (e) => {
    e.preventDefault();
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ nombre, telefono, avatar, notif_clases: notifClases, notif_rutinas: notifRutinas })
        .eq('id', session.user.id);
      if (error) throw error;
      notify('¡Perfil y avatar actualizados!');
      onUpdate();
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const cambiarPassword = async (e) => {
    e.preventDefault();
    try {
      const { error } = await supabase.auth.updateUser({ password: nuevaClave });
      if (error) throw error;
      notify('¡Contraseña actualizada con éxito!');
      setNuevaClave('');
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-10">
      <button
        onClick={onBack}
        className="px-4 py-2.5 bg-slate-900/80 hover:bg-slate-800 border border-white/10 rounded-2xl text-xs font-bold flex items-center gap-2 text-slate-200 transition-all"
      >
        <ArrowLeft className="w-4 h-4 text-emerald-400" /> Volver al Panel Principal
      </button>

      <div className="bg-gradient-to-r from-emerald-500/15 via-slate-900/90 to-cyan-500/10 border border-emerald-500/30 rounded-3xl p-6 flex items-center gap-5 shadow-2xl">
        <div className="w-20 h-20 bg-slate-950 border-2 border-emerald-500/40 rounded-3xl flex items-center justify-center text-4xl shadow-lg shrink-0">
          {avatar}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-xl font-black text-white truncate">{nombre || 'Atleta CC Athletics'}</h2>
            <span className="text-[10px] font-black uppercase px-2.5 py-0.5 bg-emerald-500 text-slate-950 rounded-full">
              {profile?.rol}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 truncate">{session.user.email}</p>
          <p className="text-[11px] text-emerald-400 font-semibold mt-1.5 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> Cuenta verificada en CC Athletics
          </p>
        </div>
      </div>

      <div className="bg-slate-900/70 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-xl space-y-5">
        <h3 className="font-bold text-base flex items-center gap-2">
          <User className="w-5 h-5 text-emerald-400" /> Personalizar Datos y Avatar
        </h3>

        <form onSubmit={guardarPerfil} className="space-y-5">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">Elige tu Insignia</label>
            <div className="grid grid-cols-6 sm:grid-cols-12 gap-2">
              {avataresDisponibles.map((em) => (
                <button
                  type="button"
                  key={em}
                  onClick={() => setAvatar(em)}
                  className={`aspect-square rounded-2xl text-xl flex items-center justify-center border transition-all ${
                    avatar === em
                      ? 'bg-emerald-500/20 border-emerald-400 scale-110 shadow-lg shadow-emerald-500/20'
                      : 'bg-slate-950/80 border-white/5 hover:border-white/20'
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Nombre Completo</label>
              <input
                type="text"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full bg-slate-950/90 border border-white/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">WhatsApp</label>
              <input
                type="tel"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                placeholder="+56 9..."
                className="w-full bg-slate-950/90 border border-white/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 text-white"
              />
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            <label className="flex items-center justify-between p-3.5 bg-slate-950/70 border border-white/5 rounded-2xl cursor-pointer hover:border-white/15">
              <div>
                <p className="text-sm font-semibold text-white">Recordatorios de Clases</p>
                <p className="text-[11px] text-slate-400">Alertas visuales de tus próximas sesiones</p>
              </div>
              <input type="checkbox" checked={notifClases} onChange={(e) => setNotifClases(e.target.checked)} className="w-4 h-4 accent-emerald-500" />
            </label>

            <label className="flex items-center justify-between p-3.5 bg-slate-950/70 border border-white/5 rounded-2xl cursor-pointer hover:border-white/15">
              <div>
                <p className="text-sm font-semibold text-white">Avisos de Rutinas y Marcas</p>
                <p className="text-[11px] text-slate-400">Notificar nuevos PRs registrados</p>
              </div>
              <input type="checkbox" checked={notifRutinas} onChange={(e) => setNotifRutinas(e.target.checked)} className="w-4 h-4 accent-emerald-500" />
            </label>
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black py-3.5 rounded-2xl transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
          >
            <Check className="w-4 h-4 stroke-[3]" /> Guardar Cambios
          </button>
        </form>
      </div>

      <div className="bg-slate-900/70 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-xl space-y-4">
        <h3 className="font-bold text-base flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-rose-400" /> Cambiar Contraseña
        </h3>
        <form onSubmit={cambiarPassword} className="flex flex-col sm:flex-row gap-3">
          <input
            type="password"
            minLength={6}
            required
            value={nuevaClave}
            onChange={(e) => setNuevaClave(e.target.value)}
            placeholder="Nueva contraseña (mín. 6 caracteres)"
            className="flex-1 bg-slate-950/90 border border-white/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 text-white"
          />
          <button type="submit" className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-2xl text-xs border border-white/10 transition-all">
            Actualizar Clave
          </button>
        </form>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// DASHBOARD DEL COACH (FILTRO AGENDA + FEEDBACK ALUMNOS)
// ----------------------------------------------------
function CoachDashboard({ notify }) {
  const [activeTab, setActiveTab] = useState('agenda');
  const [disponibilidad, setDisponibilidad] = useState([]);
  const [reservas, setReservas] = useState([]);
  const [alumnos, setAlumnos] = useState([]);
  const [historialAlumno, setHistorialAlumno] = useState([]);
  const [comunicados, setComunicados] = useState([]);
  const [ejercicios, setEjercicios] = useState([]);

  // Filtro de tiempo en Agenda del Coach: 'proximas' | 'hoy' | 'todas'
  const [filtroAgenda, setFiltroAgenda] = useState('proximas');

  const [modoHorario, setModoHorario] = useState('recurrente');
  const [recInicioFecha, setRecInicioFecha] = useState('');
  const [recFinFecha, setRecFinFecha] = useState('');
  const [recDias, setRecDias] = useState([1, 3, 5]);
  const [recHoraDesde, setRecHoraDesde] = useState('08:00');
  const [recHoraHasta, setRecHoraHasta] = useState('11:00');
  const [recDuracionMin, setRecDuracionMin] = useState(60);
  const [recUbicacion, setRecUbicacion] = useState('Gimnasio Edificio');

  const [masivoTipo, setMasivoTipo] = useState('rango');
  const [masivoDesde, setMasivoDesde] = useState('');
  const [masivoHasta, setMasivoHasta] = useState('');
  const [masivoDiaSemana, setMasivoDiaSemana] = useState(6);

  const [alumnoSeleccionado, setAlumnoSeleccionado] = useState('');
  const [ejercicio, setEjercicio] = useState('');
  const [series, setSeries] = useState(4);
  const [repeticiones, setRepeticiones] = useState(10);
  const [pesoKg, setPesoKg] = useState('');
  const [rpe, setRpe] = useState(8);
  const [notasTecnicas, setNotasTecnicas] = useState('');

  const [nuevoNombreEj, setNuevoNombreEj] = useState('');
  const [nuevaCatEj, setNuevaCatEj] = useState('Piernas');
  const [nuevaDescEj, setNuevaDescEj] = useState('');
  const [nuevoVideoEj, setNuevoVideoEj] = useState('');

  const [destinatarioNota, setDestinatarioNota] = useState('global');
  const [tituloNota, setTituloNota] = useState('');
  const [contenidoNota, setContenidoNota] = useState('');

  useEffect(() => { fetchCoachData(); }, []);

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

  const toggleDiaRecurrente = (diaNum) => {
    setRecDias((prev) => prev.includes(diaNum) ? prev.filter((d) => d !== diaNum) : [...prev, diaNum]);
  };

  const generarBloquesRecurrentes = async (e) => {
    e.preventDefault();
    if (!recInicioFecha || !recFinFecha || recDias.length === 0) return;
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

    if (nuevosBloques.length === 0) return;
    const { error } = await supabase.from('disponibilidad').insert(nuevosBloques);
    if (error) alert(error.message);
    else {
      notify(`¡${nuevosBloques.length} horarios publicados!`);
      fetchCoachData();
    }
  };

  const descargarPlantillaHorarios = () => {
    const ws = XLSX.utils.json_to_sheet([{ fecha: '2026-12-07', hora_inicio: '08:00', hora_fin: '09:00', ubicacion: 'Gimnasio Edificio' }]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Horarios');
    XLSX.writeFile(wb, 'Plantilla_Horarios_CC_Athletics.xlsx');
  };

  const subirExcelHorarios = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const buffer = await file.arrayBuffer();
      const wb = XLSX.read(buffer);
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
      const bloques = rows
        .map((r) => ({
          fecha: parseExcelDate(r.fecha || r.Fecha),
          hora_inicio: parseExcelTime(r.hora_inicio || r['Hora Inicio']),
          hora_fin: parseExcelTime(r.hora_fin || r['Hora Fin']),
          ubicacion: String(r.ubicacion || r.Ubicacion || 'Gimnasio Edificio').trim()
        }))
        .filter((b) => b.fecha && b.hora_inicio && b.hora_fin);

      if (bloques.length === 0) return alert('Sin filas válidas.');
      const { error } = await supabase.from('disponibilidad').insert(bloques);
      if (error) throw error;
      notify(`¡${bloques.length} bloques importados desde Excel!`);
      fetchCoachData();
    } catch (err) {
      alert(err.message);
    } finally {
      e.target.value = '';
    }
  };

  const cancelarHorariosMasivo = async (e) => {
    e.preventDefault();
    if (!masivoDesde || !masivoHasta) return;
    const idsABorrar = disponibilidad
      .filter((d) => {
        if (d.fecha < masivoDesde || d.fecha > masivoHasta) return false;
        if (masivoTipo === 'rango') return true;
        const [y, m, day] = d.fecha.split('-').map(Number);
        return new Date(y, m - 1, day).getDay() === parseInt(masivoDiaSemana, 10);
      })
      .map((d) => d.id);

    if (idsABorrar.length === 0) return alert('No hay bloques en ese criterio.');
    if (!confirm(`⚠️ Se eliminarán ${idsABorrar.length} bloques. ¿Confirmar?`)) return;

    await supabase.from('reservas').delete().in('disponibilidad_id', idsABorrar);
    const { error } = await supabase.from('disponibilidad').delete().in('id', idsABorrar);
    if (error) alert(error.message);
    else {
      notify(`¡${idsABorrar.length} bloques cancelados!`);
      setMasivoDesde(''); setMasivoHasta('');
      fetchCoachData();
    }
  };

  const cancelarBloqueCoach = async (id) => {
    if (!confirm('¿Cancelar este bloque?')) return;
    await supabase.from('reservas').delete().eq('disponibilidad_id', id);
    await supabase.from('disponibilidad').delete().eq('id', id);
    notify('Bloque eliminado');
    fetchCoachData();
  };

  const cancelarReservaCoach = async (id) => {
    if (!confirm('¿Liberar este horario?')) return;
    await supabase.from('reservas').delete().eq('id', id);
    notify('Reserva cancelada y cupo liberado');
    fetchCoachData();
  };

  const registrarCarga = async (e) => {
    e.preventDefault();
    if (!alumnoSeleccionado) return;
    const { error } = await supabase.from('historial_cargas').insert([
      { alumno_id: alumnoSeleccionado, ejercicio, series: parseInt(series), repeticiones: parseInt(repeticiones), peso_kg: parseFloat(pesoKg), rpe: parseInt(rpe), notas_tecnicas: notasTecnicas || null }
    ]);
    if (error) alert(error.message);
    else {
      notify('¡Marca registrada!');
      setEjercicio(''); setPesoKg(''); setNotasTecnicas('');
      fetchHistorialAlumno(alumnoSeleccionado);
    }
  };

  const crearEjercicioGuia = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from('ejercicios').insert([
      { nombre: nuevoNombreEj, categoria: nuevaCatEj, descripcion: nuevaDescEj, video_url: nuevoVideoEj }
    ]);
    if (error) alert(error.message);
    else {
      notify('¡Guía publicada en la biblioteca!');
      setNuevoNombreEj(''); setNuevaDescEj(''); setNuevoVideoEj('');
      fetchCoachData();
    }
  };

  const eliminarEjercicio = async (id) => {
    await supabase.from('ejercicios').delete().eq('id', id);
    notify('Guía eliminada');
    fetchCoachData();
  };

  const publicarComunicado = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from('comunicados').insert([
      { alumno_id: destinatarioNota === 'global' ? null : destinatarioNota, titulo: tituloNota, contenido: contenidoNota }
    ]);
    if (error) alert(error.message);
    else {
      notify('¡Comunicado enviado!');
      setTituloNota(''); setContenidoNota('');
      fetchCoachData();
    }
  };

  const eliminarComunicado = async (id) => {
    await supabase.from('comunicados').delete().eq('id', id);
    notify('Nota eliminada');
    fetchCoachData();
  };

  const reservasFiltradas = useMemo(() => {
    const hoy = new Date().toISOString().split('T')[0];
    return reservas.filter((r) => {
      const f = r.disponibilidad?.fecha || '';
      if (filtroAgenda === 'hoy') return f === hoy;
      if (filtroAgenda === 'proximas') return f >= hoy;
      return true;
    });
  }, [reservas, filtroAgenda]);

  const diasSemanaLabels = [
    { num: 1, label: 'Lun' }, { num: 2, label: 'Mar' }, { num: 3, label: 'Mié' },
    { num: 4, label: 'Jue' }, { num: 5, label: 'Vie' }, { num: 6, label: 'Sáb' }, { num: 0, label: 'Dom' }
  ];

  const tabs = [
    { id: 'agenda', label: 'Agenda', icon: Calendar, badge: reservasFiltradas.length },
    { id: 'horarios', label: 'Horarios', icon: Clock, badge: disponibilidad.length },
    { id: 'cargas', label: 'Cargas', icon: Dumbbell },
    { id: 'guias', label: 'Guías', icon: BookOpen },
    { id: 'notas', label: 'Notas', icon: Send }
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-slate-900/70 backdrop-blur-xl border border-white/10 rounded-3xl p-4 flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left">
          <div className="p-3 bg-emerald-500/15 border border-emerald-500/20 rounded-2xl text-emerald-400">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400">Alumnos</p>
            <p className="text-xl sm:text-2xl font-black text-white">{alumnos.length}</p>
          </div>
        </div>

        <div className="bg-slate-900/70 backdrop-blur-xl border border-white/10 rounded-3xl p-4 flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left">
          <div className="p-3 bg-cyan-500/15 border border-cyan-500/20 rounded-2xl text-cyan-400">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400">Reservas</p>
            <p className="text-xl sm:text-2xl font-black text-white">{reservas.length}</p>
          </div>
        </div>

        <div className="bg-slate-900/70 backdrop-blur-xl border border-white/10 rounded-3xl p-4 flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left">
          <div className="p-3 bg-amber-500/15 border border-amber-500/20 rounded-2xl text-amber-400">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400">Guías</p>
            <p className="text-xl sm:text-2xl font-black text-white">{ejercicios.length}</p>
          </div>
        </div>
      </div>

      <div className="hidden sm:grid grid-cols-5 gap-2 bg-slate-900/80 p-1.5 rounded-2xl border border-white/10">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                active
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 shadow-lg shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
              {t.badge > 0 && (
                <span className={`px-1.5 py-0.5 text-[10px] rounded-full ${active ? 'bg-slate-950/20 text-slate-950' : 'bg-white/10 text-slate-300'}`}>
                  {t.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#070b16]/95 backdrop-blur-xl border-t border-white/10 px-2 py-2 grid grid-cols-5 gap-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex flex-col items-center justify-center py-1.5 rounded-2xl transition-all relative ${
                active ? 'text-emerald-400 bg-emerald-500/10' : 'text-slate-500'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span className="text-[10px] font-bold">{t.label}</span>
              {t.badge > 0 && (
                <span className="absolute top-1 right-2.5 w-4 h-4 rounded-full bg-emerald-500 text-slate-950 text-[9px] font-black flex items-center justify-center">
                  {t.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {activeTab === 'agenda' && (
        <div className="bg-slate-900/70 backdrop-blur-xl border border-white/10 rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-black">Clases Agendadas</h2>
            <div className="flex gap-1 bg-slate-950 p-1 rounded-xl border border-white/10">
              {[
                { id: 'hoy', label: 'Hoy' },
                { id: 'proximas', label: 'Próximas' },
                { id: 'todas', label: 'Todas' }
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFiltroAgenda(f.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    filtroAgenda === f.id ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {reservasFiltradas.length === 0 ? (
            <div className="text-center py-14 px-4 bg-slate-950/50 border border-white/5 rounded-2xl space-y-2">
              <Inbox className="w-10 h-10 text-slate-600 mx-auto" />
              <p className="text-sm font-bold text-slate-300">Sin reservas en este filtro</p>
              <p className="text-xs text-slate-500">Prueba cambiando a "Próximas" o "Todas".</p>
            </div>
          ) : (
            <div className="space-y-3">
              {reservasFiltradas.map((r) => (
                <div key={r.id} className="bg-slate-950/80 border border-white/10 rounded-2xl p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-11 h-11 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-2xl shrink-0">
                      {r.profiles?.avatar || '👤'}
                    </span>
                    <div className="min-w-0">
                      <p className="font-bold text-white truncate">{r.profiles?.nombre}</p>
                      <p className="text-xs text-emerald-400 font-medium mt-0.5">
                        📅 {formatFechaBonita(r.disponibilidad?.fecha)} • 🕒 {r.disponibilidad?.hora_inicio?.slice(0, 5)}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => cancelarReservaCoach(r.id)}
                    className="px-3.5 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-bold rounded-xl border border-rose-500/20 shrink-0"
                  >
                    Cancelar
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
            <div className="bg-slate-900/70 backdrop-blur-xl border border-white/10 rounded-3xl p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black">Publicar Horarios</h2>
                <div className="flex gap-1 bg-slate-950 p-1 rounded-xl border border-white/10">
                  <button
                    type="button"
                    onClick={() => setModoHorario('recurrente')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${modoHorario === 'recurrente' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'}`}
                  >
                    ⚡ Semana
                  </button>
                  <button
                    type="button"
                    onClick={() => setModoHorario('excel')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${modoHorario === 'excel' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'}`}
                  >
                    📊 Excel
                  </button>
                </div>
              </div>

              {modoHorario === 'recurrente' ? (
                <form onSubmit={generarBloquesRecurrentes} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Desde</label>
                      <input type="date" required value={recInicioFecha} onChange={(e) => setRecInicioFecha(e.target.value)} className="w-full bg-slate-950 border border-white/10 rounded-2xl px-3 py-2.5 text-sm text-white" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Hasta</label>
                      <input type="date" required value={recFinFecha} onChange={(e) => setRecFinFecha(e.target.value)} className="w-full bg-slate-950 border border-white/10 rounded-2xl px-3 py-2.5 text-sm text-white" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1.5">Días Activos</label>
                    <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                      {diasSemanaLabels.map((d) => (
                        <button
                          key={d.num}
                          type="button"
                          onClick={() => toggleDiaRecurrente(d.num)}
                          className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                            recDias.includes(d.num) ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300' : 'bg-slate-950 border-white/5 text-slate-500'
                          }`}
                        >
                          {d.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] uppercase text-slate-400 mb-1">Inicio</label>
                      <input type="time" required value={recHoraDesde} onChange={(e) => setRecHoraDesde(e.target.value)} className="w-full bg-slate-950 border border-white/10 rounded-2xl px-2.5 py-2.5 text-sm text-white" />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-slate-400 mb-1">Fin</label>
                      <input type="time" required value={recHoraHasta} onChange={(e) => setRecHoraHasta(e.target.value)} className="w-full bg-slate-950 border border-white/10 rounded-2xl px-2.5 py-2.5 text-sm text-white" />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase text-slate-400 mb-1">Bloque</label>
                      <select value={recDuracionMin} onChange={(e) => setRecDuracionMin(e.target.value)} className="w-full bg-slate-950 border border-white/10 rounded-2xl px-2 py-2.5 text-sm text-white">
                        <option value={60}>60m</option>
                        <option value={45}>45m</option>
                      </select>
                    </div>
                  </div>

                  <input type="text" required value={recUbicacion} onChange={(e) => setRecUbicacion(e.target.value)} placeholder="Ubicación" className="w-full bg-slate-950 border border-white/10 rounded-2xl px-4 py-2.5 text-sm text-white" />

                  <button type="submit" className="w-full bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-black py-3.5 rounded-2xl shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2">
                    <Zap className="w-4 h-4" /> Publicar Semana
                  </button>
                </form>
              ) : (
                <div className="space-y-4">
                  <button type="button" onClick={descargarPlantillaHorarios} className="w-full bg-slate-950 border border-white/10 text-slate-200 font-bold py-3 rounded-2xl text-xs flex items-center justify-center gap-2">
                    <Download className="w-4 h-4 text-emerald-400" /> Descargar Plantilla Excel (.xlsx)
                  </button>
                  <label className="block w-full cursor-pointer bg-emerald-500/10 border-2 border-dashed border-emerald-500/40 rounded-2xl p-6 text-center">
                    <Upload className="w-7 h-7 text-emerald-400 mx-auto mb-2" />
                    <span className="text-xs font-bold text-emerald-400">Subir archivo Excel de Horarios</span>
                    <input type="file" accept=".xlsx,.xls,.csv" onChange={subirExcelHorarios} className="hidden" />
                  </label>
                </div>
              )}
            </div>

            <div className="bg-slate-900/70 backdrop-blur-xl border border-rose-500/25 rounded-3xl p-5 sm:p-6 space-y-4">
              <h3 className="font-bold text-base text-rose-400 flex items-center gap-2">
                <Trash className="w-4 h-4" /> Cancelación Masiva
              </h3>
              <form onSubmit={cancelarHorariosMasivo} className="space-y-3">
                <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-xl border border-white/5">
                  <button type="button" onClick={() => setMasivoTipo('rango')} className={`py-1.5 rounded-lg text-xs font-bold ${masivoTipo === 'rango' ? 'bg-rose-500 text-white' : 'text-slate-400'}`}>
                    Por Rango
                  </button>
                  <button type="button" onClick={() => setMasivoTipo('dia')} className={`py-1.5 rounded-lg text-xs font-bold ${masivoTipo === 'dia' ? 'bg-rose-500 text-white' : 'text-slate-400'}`}>
                    Por Día Fijo
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input type="date" required value={masivoDesde} onChange={(e) => setMasivoDesde(e.target.value)} className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white" />
                  <input type="date" required value={masivoHasta} onChange={(e) => setMasivoHasta(e.target.value)} className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white" />
                </div>
                {masivoTipo === 'dia' && (
                  <select value={masivoDiaSemana} onChange={(e) => setMasivoDiaSemana(e.target.value)} className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white">
                    <option value={1}>Lunes</option><option value={2}>Martes</option><option value={3}>Miércoles</option>
                    <option value={4}>Jueves</option><option value={5}>Viernes</option><option value={6}>Sábado</option><option value={0}>Domingo</option>
                  </select>
                )}
                <button type="submit" className="w-full bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 font-bold py-2.5 rounded-2xl text-xs">
                  Limpiar Bloques Seleccionados
                </button>
              </form>
            </div>
          </div>

          <div className="bg-slate-900/70 backdrop-blur-xl border border-white/10 rounded-3xl p-5 sm:p-6">
            <h2 className="text-lg font-black mb-4">Bloques Activos ({disponibilidad.length})</h2>
            {disponibilidad.length === 0 ? (
              <div className="text-center py-14 bg-slate-950/50 rounded-2xl border border-white/5">
                <Clock className="w-9 h-9 text-slate-600 mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-400">No hay horarios publicados</p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
                {disponibilidad.map((d) => (
                  <div key={d.id} className="bg-slate-950/80 border border-white/10 rounded-2xl p-3.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white capitalize">{formatFechaBonita(d.fecha)} • {d.hora_inicio?.slice(0, 5)} - {d.hora_fin?.slice(0, 5)}</p>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">📍 {d.ubicacion}</p>
                    </div>
                    <button onClick={() => cancelarBloqueCoach(d.id)} className="px-3 py-1.5 bg-rose-500/10 text-rose-400 text-[11px] font-bold rounded-xl border border-rose-500/20 shrink-0">
                      Borrar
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
          <div className="space-y-6">
            <div className="bg-slate-900/70 backdrop-blur-xl border border-white/10 rounded-3xl p-5 sm:p-6 space-y-4">
              <h2 className="text-lg font-black">Registrar Marca / PR</h2>
              <form onSubmit={registrarCarga} className="space-y-3.5">
                <select value={alumnoSeleccionado} onChange={(e) => setAlumnoSeleccionado(e.target.value)} required className="w-full bg-slate-950 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white">
                  <option value="">-- Selecciona un alumno --</option>
                  {alumnos.map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}
                </select>
                <input type="text" required placeholder="Ejercicio (Ej. Prensa 45°)" value={ejercicio} onChange={(e) => setEjercicio(e.target.value)} className="w-full bg-slate-950 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white" />
                <div className="grid grid-cols-3 gap-2">
                  <input type="number" required placeholder="Series" value={series} onChange={(e) => setSeries(e.target.value)} className="bg-slate-950 border border-white/10 rounded-2xl px-3 py-3 text-sm text-white" />
                  <input type="number" required placeholder="Reps" value={repeticiones} onChange={(e) => setRepeticiones(e.target.value)} className="bg-slate-950 border border-white/10 rounded-2xl px-3 py-3 text-sm text-white" />
                  <input type="number" step="0.5" required placeholder="Kg" value={pesoKg} onChange={(e) => setPesoKg(e.target.value)} className="bg-slate-950 border border-white/10 rounded-2xl px-3 py-3 text-sm text-white" />
                </div>
                <input type="text" placeholder="Nota técnica del coach (opcional)" value={notasTecnicas} onChange={(e) => setNotasTecnicas(e.target.value)} className="w-full bg-slate-950 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white" />
                <button type="submit" className="w-full bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-black py-3.5 rounded-2xl shadow-lg shadow-emerald-500/20">
                  Guardar Levantamiento
                </button>
              </form>
            </div>

            <PlateCalculator />
          </div>

          <div className="space-y-4">
            {historialAlumno.length > 0 && <ProgressChart records={historialAlumno} />}
            <div className="bg-slate-900/70 backdrop-blur-xl border border-white/10 rounded-3xl p-5 sm:p-6">
              <h2 className="text-base font-black mb-3">Historial y Sensaciones del Atleta</h2>
              {historialAlumno.length === 0 ? (
                <p className="text-xs text-slate-400">Selecciona un alumno para ver su gráfico, registros y comentarios.</p>
              ) : (
                <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                  {historialAlumno.map((h) => (
                    <div key={h.id} className="bg-slate-950/80 border border-white/10 rounded-2xl p-3.5 space-y-1.5">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="text-sm font-bold text-emerald-400">{h.ejercicio}</p>
                          <p className="text-[11px] text-slate-400">{h.fecha} • {h.series}x{h.repeticiones}</p>
                        </div>
                        <span className="text-base font-black text-white">{h.peso_kg} kg</span>
                      </div>
                      {h.feedback_alumno && (
                        <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-xl px-3 py-1.5 text-[11px] text-cyan-300">
                          💬 Atleta: "{h.feedback_alumno}"
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'guias' && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="bg-slate-900/70 backdrop-blur-xl border border-white/10 rounded-3xl p-5 sm:p-6 h-fit space-y-4">
            <h2 className="text-lg font-black">Nueva Guía Técnica</h2>
            <form onSubmit={crearEjercicioGuia} className="space-y-3.5">
              <input type="text" required placeholder="Nombre del ejercicio" value={nuevoNombreEj} onChange={(e) => setNuevoNombreEj(e.target.value)} className="w-full bg-slate-950 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white" />
              <select value={nuevaCatEj} onChange={(e) => setNuevaCatEj(e.target.value)} className="w-full bg-slate-950 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white">
                <option value="Piernas">Piernas</option><option value="Espalda">Espalda</option><option value="Pecho">Pecho</option>
                <option value="Hombros">Hombros</option><option value="Brazos">Brazos</option><option value="Core">Core</option>
              </select>
              <textarea rows="3" required placeholder="Claves técnicas y ejecución..." value={nuevaDescEj} onChange={(e) => setNuevaDescEj(e.target.value)} className="w-full bg-slate-950 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white" />
              <input type="url" placeholder="Link YouTube (opcional)" value={nuevoVideoEj} onChange={(e) => setNuevoVideoEj(e.target.value)} className="w-full bg-slate-950 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white" />
              <button type="submit" className="w-full bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-black py-3.5 rounded-2xl">
                Publicar Guía
              </button>
            </form>
          </div>

          <div className="bg-slate-900/70 backdrop-blur-xl border border-white/10 rounded-3xl p-5 sm:p-6 space-y-3">
            <h2 className="text-lg font-black">Biblioteca ({ejercicios.length})</h2>
            {ejercicios.map((ex) => (
              <div key={ex.id} className="bg-slate-950/80 border border-white/10 rounded-2xl p-4 space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">{ex.categoria}</span>
                  <button onClick={() => eliminarEjercicio(ex.id)} className="text-slate-500 hover:text-rose-400"><Trash2 className="w-4 h-4" /></button>
                </div>
                <h3 className="font-bold text-white text-sm">{ex.nombre}</h3>
                <p className="text-xs text-slate-400 whitespace-pre-line">{ex.descripcion}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'notas' && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="bg-slate-900/70 backdrop-blur-xl border border-white/10 rounded-3xl p-5 sm:p-6 h-fit space-y-4">
            <h2 className="text-lg font-black">Enviar Rutina o Aviso</h2>
            <form onSubmit={publicarComunicado} className="space-y-3.5">
              <select value={destinatarioNota} onChange={(e) => setDestinatarioNota(e.target.value)} className="w-full bg-slate-950 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white">
                <option value="global">📢 Todos los alumnos</option>
                {alumnos.map((a) => <option key={a.id} value={a.id}>👤 {a.nombre}</option>)}
              </select>
              <input type="text" required placeholder="Título del comunicado" value={tituloNota} onChange={(e) => setTituloNota(e.target.value)} className="w-full bg-slate-950 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white" />
              <textarea rows="4" required placeholder="Detalle de la rutina o mensaje..." value={contenidoNota} onChange={(e) => setContenidoNota(e.target.value)} className="w-full bg-slate-950 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white" />
              <button type="submit" className="w-full bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-black py-3.5 rounded-2xl">
                Enviar Ahora
              </button>
            </form>
          </div>
          <div className="bg-slate-900/70 backdrop-blur-xl border border-white/10 rounded-3xl p-5 sm:p-6 space-y-3">
            <h2 className="text-lg font-black">Enviados ({comunicados.length})</h2>
            {comunicados.map((c) => (
              <div key={c.id} className="bg-slate-950/80 border border-white/10 rounded-2xl p-4">
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-white text-sm">{c.titulo}</h3>
                  <button onClick={() => eliminarComunicado(c.id)} className="text-slate-500 hover:text-rose-400"><Trash2 className="w-4 h-4" /></button>
                </div>
                <p className="text-xs text-slate-400 mt-1.5 whitespace-pre-line">{c.contenido}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------
// DASHBOARD DEL ALUMNO (CON CALCULADORA Y FEEDBACK)
// ----------------------------------------------------
function StudentDashboard({ session, profile, notify }) {
  const [activeTab, setActiveTab] = useState('reservar');
  const [disponibilidad, setDisponibilidad] = useState([]);
  const [misReservas, setMisReservas] = useState([]);
  const [miHistorial, setMiHistorial] = useState([]);
  const [misNotas, setMisNotas] = useState([]);
  const [ejercicios, setEjercicios] = useState([]);

  const [busquedaGuia, setBusquedaGuia] = useState('');
  const [catFiltro, setCatFiltro] = useState('Todas');

  // Estado para editar feedback del alumno en un levantamiento
  const [editandoFeedbackId, setEditandoFeedbackId] = useState(null);
  const [textoFeedback, setTextoFeedback] = useState('');

  useEffect(() => { fetchStudentData(); }, []);

  const fetchStudentData = async () => {
    const hoy = new Date().toISOString().split('T')[0];
    const { data: disp } = await supabase.from('disponibilidad').select('*').eq('activo', true).gte('fecha', hoy).order('fecha', { ascending: true }).order('hora_inicio', { ascending: true });
    const { data: todasRes } = await supabase.from('reservas').select('disponibilidad_id').eq('estado', 'confirmada');
    const ocupadosIds = new Set((todasRes || []).map((r) => r.disponibilidad_id));

    if (disp) setDisponibilidad(disp.filter((d) => !ocupadosIds.has(d.id)));

    const { data: res } = await supabase.from('reservas').select('*, disponibilidad(*)').eq('alumno_id', session.user.id).order('created_at', { ascending: false });
    if (res) setMisReservas(res);

    const { data: hist } = await supabase.from('historial_cargas').select('*').eq('alumno_id', session.user.id).order('fecha', { ascending: false });
    if (hist) setMiHistorial(hist);

    const { data: notas } = await supabase.from('comunicados').select('*').order('created_at', { ascending: false });
    if (notas) setMisNotas(notas);

    const { data: ejer } = await supabase.from('ejercicios').select('*').order('nombre', { ascending: true });
    if (ejer) setEjercicios(ejer);
  };

  const reservarClase = async (id) => {
    const { error } = await supabase.from('reservas').insert([{ disponibilidad_id: id, alumno_id: session.user.id }]);
    if (error) alert('Este horario ya fue tomado.');
    else {
      notify('🔥 ¡Clase agendada en CC Athletics!');
      fetchStudentData();
    }
  };

  const cancelarMiReserva = async (id) => {
    if (!confirm('¿Cancelar asistencia a esta clase? El cupo volverá a quedar disponible.')) return;
    const { error } = await supabase.from('reservas').delete().eq('id', id);
    if (error) alert(error.message);
    else {
      notify('Reserva cancelada y cupo liberado');
      fetchStudentData();
    }
  };

  const guardarFeedbackAlumno = async (cargaId) => {
    const { error } = await supabase
      .from('historial_cargas')
      .update({ feedback_alumno: textoFeedback.trim() || null })
      .eq('id', cargaId);

    if (error) {
      alert('Error al guardar nota: ' + error.message);
    } else {
      notify('💬 Sensación enviada a Carlos');
      setEditandoFeedbackId(null);
      setTextoFeedback('');
      fetchStudentData();
    }
  };

  const proximaClase = misReservas.length > 0 ? misReservas[0] : null;
  const maxPesoTotal = miHistorial.length > 0 ? Math.max(...miHistorial.map((h) => Number(h.peso_kg) || 0)) : 0;

  const guiasFiltradas = ejercicios.filter((ex) => {
    const matchCat = catFiltro === 'Todas' || ex.categoria === catFiltro;
    const matchText = ex.nombre.toLowerCase().includes(busquedaGuia.toLowerCase()) || ex.descripcion.toLowerCase().includes(busquedaGuia.toLowerCase());
    return matchCat && matchText;
  });

  const tabs = [
    { id: 'reservar', label: 'Reservar', icon: Calendar, badge: disponibilidad.length },
    { id: 'mis-reservas', label: 'Mis Clases', icon: CheckCircle2, badge: misReservas.length },
    { id: 'progreso', label: 'Progreso', icon: TrendingUp },
    { id: 'guias', label: 'Guías', icon: BookOpen },
    { id: 'notas', label: 'Notas', icon: Bell, badge: misNotas.length }
  ];

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden bg-gradient-to-br from-emerald-500/20 via-slate-900/90 to-cyan-500/10 border border-emerald-500/30 rounded-3xl p-6 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-950/70 border border-white/10 text-[11px] font-bold text-emerald-400">
              <Flame className="w-3.5 h-3.5" /> CC ATHLETICS • ATLETA
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight">
              ¡A darle con todo, {profile?.nombre?.split(' ')[0] || 'Atleta'}!
            </h2>
            {proximaClase ? (
              <p className="text-xs text-emerald-300 font-semibold flex items-center gap-1.5">
                <Bell className="w-3.5 h-3.5 animate-bounce" />
                Próxima sesión: <span className="capitalize">{formatFechaBonita(proximaClase.disponibilidad?.fecha)}</span> a las {proximaClase.disponibilidad?.hora_inicio?.slice(0, 5)}
              </p>
            ) : (
              <p className="text-xs text-slate-300">
                Aún no tienes horas reservadas esta semana. ¡Elige tu bloque abajo!
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5 shrink-0">
            <div className="bg-slate-950/75 border border-white/10 rounded-2xl px-4 py-2.5 text-center">
              <p className="text-[10px] font-bold uppercase text-slate-400">Sesiones</p>
              <p className="text-lg font-black text-white">{misReservas.length}</p>
            </div>
            <div className="bg-slate-950/75 border border-white/10 rounded-2xl px-4 py-2.5 text-center">
              <p className="text-[10px] font-bold uppercase text-slate-400">Tope Kg</p>
              <p className="text-lg font-black text-emerald-400">{maxPesoTotal} kg</p>
            </div>
          </div>
        </div>
      </div>

      <div className="hidden sm:grid grid-cols-5 gap-2 bg-slate-900/80 p-1.5 rounded-2xl border border-white/10">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                active
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 shadow-lg shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
              {t.badge > 0 && (
                <span className={`px-1.5 py-0.5 text-[10px] rounded-full ${active ? 'bg-slate-950/20 text-slate-950' : 'bg-white/10 text-slate-300'}`}>
                  {t.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#070b16]/95 backdrop-blur-xl border-t border-white/10 px-2 py-2 grid grid-cols-5 gap-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex flex-col items-center justify-center py-1.5 rounded-2xl transition-all relative ${
                active ? 'text-emerald-400 bg-emerald-500/10' : 'text-slate-500'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span className="text-[10px] font-bold">{t.label}</span>
              {t.badge > 0 && (
                <span className="absolute top-1 right-2.5 w-4 h-4 rounded-full bg-emerald-500 text-slate-950 text-[9px] font-black flex items-center justify-center">
                  {t.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {activeTab === 'reservar' && (
        <div className="bg-slate-900/70 backdrop-blur-xl border border-white/10 rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-lg font-black text-white">Cupos Disponibles</h3>
              <p className="text-xs text-slate-400">Toca un bloque para asegurar tu entrenamiento</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
              {disponibilidad.length} libres
            </span>
          </div>

          {disponibilidad.length === 0 ? (
            <div className="text-center py-14 px-4 bg-slate-950/60 border border-white/5 rounded-3xl space-y-3">
              <div className="w-14 h-14 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-center text-emerald-400 mx-auto">
                <Clock className="w-7 h-7 animate-pulse" />
              </div>
              <h4 className="text-base font-bold text-white">Agenda en preparación</h4>
              <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
                Carlos aún no ha liberado nuevos bloques para esta semana. Revisa en un rato.
              </p>
              <button
                onClick={() => setActiveTab('guias')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-emerald-400 border border-white/10 transition-colors"
              >
                Explorar Biblioteca de Ejercicios <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="grid gap-3.5 sm:grid-cols-2">
              {disponibilidad.map((d) => (
                <div
                  key={d.id}
                  className="group bg-slate-950/80 border border-white/10 hover:border-emerald-500/50 rounded-2xl p-4 flex flex-col justify-between transition-all hover:-translate-y-0.5 shadow-lg"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[11px] font-black uppercase tracking-wider text-emerald-400 capitalize">
                        {formatFechaBonita(d.fecha)}
                      </span>
                      <p className="text-xl font-black text-white mt-0.5">
                        {d.hora_inicio?.slice(0, 5)} <span className="text-sm font-normal text-slate-500">a {d.hora_fin?.slice(0, 5)}</span>
                      </p>
                      <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-emerald-400" /> {d.ubicacion}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-extrabold">
                      LIBRE
                    </span>
                  </div>

                  <button
                    onClick={() => reservarClase(d.id)}
                    className="mt-4 w-full bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black py-2.5 rounded-xl text-xs transition-all shadow-md shadow-emerald-500/15 active:scale-[0.98]"
                  >
                    Reservar este Cupo
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'mis-reservas' && (
        <div className="bg-slate-900/70 backdrop-blur-xl border border-white/10 rounded-3xl p-5 sm:p-6">
          <h3 className="text-lg font-black mb-4">Mis Sesiones Agendadas</h3>
          {misReservas.length === 0 ? (
            <div className="text-center py-14 px-4 bg-slate-950/60 border border-white/5 rounded-3xl space-y-3">
              <Calendar className="w-10 h-10 text-indigo-400 mx-auto" />
              <h4 className="text-base font-bold text-white">Sin clases activas</h4>
              <button
                onClick={() => setActiveTab('reservar')}
                className="px-4 py-2 bg-emerald-500 text-slate-950 font-bold text-xs rounded-xl"
              >
                Ir a Reservar Hora
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {misReservas.map((r) => (
                <div key={r.id} className="bg-slate-950/80 border border-emerald-500/20 rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">
                      Confirmada
                    </span>
                    <p className="font-black text-white text-base mt-1 capitalize">
                      {formatFechaBonita(r.disponibilidad?.fecha)} • {r.disponibilidad?.hora_inicio?.slice(0, 5)} - {r.disponibilidad?.hora_fin?.slice(0, 5)}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-emerald-400" /> {r.disponibilidad?.ubicacion}
                    </p>
                  </div>
                  <button
                    onClick={() => cancelarMiReserva(r.id)}
                    className="w-full sm:w-auto px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-bold rounded-xl border border-rose-500/20 transition-colors"
                  >
                    Cancelar Asistencia
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'progreso' && (
        <div className="space-y-5">
          {miHistorial.length > 0 && <ProgressChart records={miHistorial} />}

          <PlateCalculator />

          <div className="bg-slate-900/70 backdrop-blur-xl border border-white/10 rounded-3xl p-5 sm:p-6">
            <h3 className="text-lg font-black mb-4">Bitácora de Levantamientos</h3>
            {miHistorial.length === 0 ? (
              <div className="text-center py-14 px-4 bg-slate-950/60 border border-white/5 rounded-3xl space-y-2">
                <Trophy className="w-10 h-10 text-amber-400 mx-auto" />
                <h4 className="text-base font-bold text-white">Aún sin marcas registradas</h4>
                <p className="text-xs text-slate-400">Aquí verás tus récords, evolución y podrás dejar tus sensaciones.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {miHistorial.map((h) => (
                  <div key={h.id} className="bg-slate-950/80 border border-white/10 rounded-2xl p-4 space-y-3">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-bold text-base text-emerald-400">{h.ejercicio}</p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          📅 {h.fecha} • {h.series} series x {h.repeticiones} reps • RPE {h.rpe}
                        </p>
                        {h.notas_tecnicas && <p className="text-xs text-slate-300 mt-1 italic">🏋️‍♂️ Carlos: "{h.notas_tecnicas}"</p>}
                      </div>
                      <div className="bg-emerald-500/10 border border-emerald-500/30 px-3.5 py-2 rounded-2xl text-right">
                        <span className="text-lg font-black text-white">{h.peso_kg}</span>
                        <span className="text-xs font-bold text-emerald-400 ml-1">kg</span>
                      </div>
                    </div>

                    {/* Feedback Post-Entrenamiento del Alumno */}
                    {editandoFeedbackId === h.id ? (
                      <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-white/5">
                        <input
                          type="text"
                          value={textoFeedback}
                          onChange={(e) => setTextoFeedback(e.target.value)}
                          placeholder="Ej. Salió liviano, próxima sesión subimos 2.5 kg"
                          className="flex-1 bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                        />
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => guardarFeedbackAlumno(h.id)}
                            className="px-3 py-2 bg-emerald-500 text-slate-950 font-bold rounded-xl text-xs"
                          >
                            Guardar
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditandoFeedbackId(null)}
                            className="px-3 py-2 bg-slate-800 text-slate-300 font-bold rounded-xl text-xs"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between pt-2 border-t border-white/5">
                        {h.feedback_alumno ? (
                          <p className="text-xs text-cyan-300">💬 Mi sensación: "{h.feedback_alumno}"</p>
                        ) : (
                          <span className="text-[11px] text-slate-500">Sin comentario de sensación</span>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setEditandoFeedbackId(h.id);
                            setTextoFeedback(h.feedback_alumno || '');
                          }}
                          className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                        >
                          <MessageSquarePlus className="w-3.5 h-3.5" />
                          {h.feedback_alumno ? 'Editar' : 'Añadir sensación'}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'guias' && (
        <div className="bg-slate-900/70 backdrop-blur-xl border border-white/10 rounded-3xl p-5 sm:p-6 space-y-5">
          <div>
            <h3 className="text-lg font-black">Biblioteca Técnica</h3>
            <p className="text-xs text-slate-400">Aprende la ejecución correcta antes de subir kilos</p>
          </div>

          <div className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={busquedaGuia}
                onChange={(e) => setBusquedaGuia(e.target.value)}
                placeholder="Buscar ejercicio (ej. Prensa, Remo...)"
                className="w-full bg-slate-950/90 border border-white/10 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {['Todas', 'Piernas', 'Espalda', 'Pecho', 'Hombros', 'Brazos', 'Core'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCatFiltro(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                    catFiltro === cat
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-950/80 text-slate-400 border border-white/5 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {guiasFiltradas.length === 0 ? (
            <div className="text-center py-12 bg-slate-950/60 border border-white/5 rounded-3xl">
              <BookOpen className="w-9 h-9 text-slate-600 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-400">No se encontraron guías con ese filtro</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {guiasFiltradas.map((ex) => (
                <div key={ex.id} className="bg-slate-950/80 border border-white/10 rounded-2xl p-4 flex flex-col justify-between space-y-3">
                  <div className="space-y-2">
                    <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">
                      {ex.categoria}
                    </span>
                    <h4 className="font-bold text-white text-base">{ex.nombre}</h4>
                    <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">{ex.descripcion}</p>
                  </div>
                  {ex.video_url && (
                    <a
                      href={ex.video_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-2 w-full py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-xs font-bold text-emerald-400 transition-colors"
                    >
                      <Video className="w-4 h-4" /> Ver Demostración en Video
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'notas' && (
        <div className="bg-slate-900/70 backdrop-blur-xl border border-white/10 rounded-3xl p-5 sm:p-6">
          <h3 className="text-lg font-black mb-4">Mensajes y Rutinas de Carlos</h3>
          {misNotas.length === 0 ? (
            <div className="text-center py-14 bg-slate-950/60 border border-white/5 rounded-3xl space-y-2">
              <Inbox className="w-10 h-10 text-indigo-400 mx-auto" />
              <h4 className="text-base font-bold text-white">Bandeja al día</h4>
            </div>
          ) : (
            <div className="space-y-3">
              {misNotas.map((n) => (
                <div key={n.id} className="bg-slate-950/80 border border-white/10 rounded-2xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${n.alumno_id ? 'bg-cyan-500/15 text-cyan-400' : 'bg-emerald-500/15 text-emerald-400'}`}>
                      {n.alumno_id ? 'Para Ti' : 'Aviso General'}
                    </span>
                    <span className="text-[11px] text-slate-500">{new Date(n.created_at).toLocaleDateString('es-CL')}</span>
                  </div>
                  <h4 className="font-bold text-white text-base">{n.titulo}</h4>
                  <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">{n.contenido}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}