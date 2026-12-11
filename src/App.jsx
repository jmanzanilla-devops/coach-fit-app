import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';
import * as XLSX from 'xlsx';
import {
  Dumbbell,
  LogOut,
  KeyRound,
  CheckCircle2,
  Upload,
  Settings,
  User,
  Bell,
  ShieldCheck,
  ArrowLeft,
  Check,
  Calendar,
  Users,
  Inbox,
  Clock,
  TrendingUp,
  Trash,
  Pencil,
  Search,
  MapPin,
  Flame,
  Trophy,
  ChevronRight,
  Activity,
  AlertCircle,
  MessageSquarePlus,
  FileText,
  Send,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Phone,
  Sparkles,
  AlertTriangle,
  HelpCircle,
  X,
  UserCheck,
  Info,
  Plus,
  Award,
  HeartPulse,
  Target,
  Palette,
  Star,
  ExternalLink,
  Timer
} from 'lucide-react';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Puente de notificaciones: el componente raíz registra aquí su `notify` para que
// cualquier subcomponente pueda mostrar un toast no bloqueante en lugar de alert().
let toastBridge = null;
function appAlert(message, type) {
  const msg = String(message ?? '');
  const kind = type || (/no se pudo|no se pudieron|no se encontr|error/i.test(msg) ? 'error' : 'warning');
  if (toastBridge) toastBridge(msg, kind);
  else window.alert(msg);
}

// Tarjetas "esqueleto" que se muestran mientras llegan los datos de Supabase.
function SkeletonList({ rows = 3, label = 'Cargando…' }) {
  return (
    <div className="space-y-3" role="status" aria-live="polite" aria-label={label}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="bg-[#090d12]/90 ring-1 ring-white/[0.07] rounded-2xl p-4 flex items-center justify-between gap-3 animate-pulse">
          <div className="flex-1 space-y-2">
            <div className="h-4 w-2/3 rounded bg-slate-800" />
            <div className="h-3 w-1/2 rounded bg-slate-800/70" />
          </div>
          <div className="h-8 w-20 rounded-xl bg-slate-800" />
        </div>
      ))}
      <span className="sr-only">{label}</span>
    </div>
  );
}

// Estado vacío con mensaje claro y, opcionalmente, un botón de acción.
function EmptyState({ icon: Icon, title, description, actionLabel, onAction }) {
  return (
    <div className="text-center py-10 px-4 bg-slate-950/60 rounded-3xl ring-1 ring-white/5">
      {Icon && <Icon className="w-9 h-9 text-slate-600 mx-auto mb-2" />}
      <p className="text-sm font-bold text-slate-300">{title}</p>
      {description && <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">{description}</p>}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 px-4 py-2.5 min-h-[44px] bg-white/10 hover:bg-white/15 text-white text-xs font-black rounded-xl ring-1 ring-white/10 active:scale-95 transition-all"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

const APP_VERSION = 'v3.13.0 PRO';
const COACH_INSTAGRAM_URL = 'https://www.instagram.com/carloscurinao_/';

function CoachProfileCard({ compact = false, className = '' }) {
  const headingId = compact ? 'public-coach-profile-heading' : 'student-coach-profile-heading';

  return (
    <section
      aria-labelledby={headingId}
      className={`${compact
        ? 'rounded-2xl border border-lime-300/15 bg-black/25 p-4'
        : 'rounded-3xl bg-slate-900/70 p-5 shadow-xl ring-1 ring-lime-300/15 sm:p-6'} ${className}`}
    >
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-lime-300/10 text-lime-200 ring-1 ring-lime-300/20">
          <Dumbbell className="h-5 w-5" />
        </div>
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-lime-200">Tu coach</p>
          <h2 id={headingId} className={`${compact ? 'text-base' : 'text-lg sm:text-xl'} font-black text-white`}>
            Carlos Curinao
          </h2>
        </div>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-slate-200">
        Soy Carlos, entrenador y preparador físico. Te acompaño con planes personalizados para running, ciclismo y gimnasio.
      </p>
      <div className="mt-3 flex flex-wrap gap-2" aria-label="Áreas de entrenamiento">
        {['Running', 'Ciclismo', 'Gimnasio', 'Planes personalizados'].map((area) => (
          <span key={area} className="rounded-full border border-white/10 bg-black/20 px-3 py-1 text-xs font-semibold text-slate-200">
            {area}
          </span>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
        <p className="text-xs text-slate-400">@carloscurinao_ · Instagram</p>
        <a
          href={COACH_INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-lime-200 hover:text-lime-100"
        >
          Ver perfil <ExternalLink className="h-4 w-4" />
        </a>
      </div>
      <p className="mt-2 text-[10px] leading-relaxed text-slate-500">
        Entrenamiento con propósito, adaptado a ti.
      </p>
    </section>
  );
}

function ProfileAvatar({ value, alt = 'Foto de perfil' }) {
  const isImage = typeof value === 'string' && /^https?:\/\//i.test(value);
  return isImage
    ? <img src={value} alt={alt} className="w-full h-full rounded-[inherit] object-cover" />
    : (value || '💪');
}

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function getGoogleMapsUrl(location) {
  const value = String(location || '').trim();
  if (!value) return '';
  if (/^https:\/\/(?:maps\.app\.goo\.gl\/|maps\.google\.com\/|goo\.gl\/maps\/|www\.google\.(?:com|cl)\/maps(?:[/?#]|$))/i.test(value)) {
    return value;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(value)}`;
}

function getAgendaAssistantKey(reserva) {
  if (reserva.alumno_id) return `alumno:${reserva.alumno_id}`;
  const email = reserva.profiles?.email || reserva.email;
  return `externo:${String(email || reserva.id).toLowerCase()}`;
}

async function subirFotoPerfil(file, userId) {
  const allowedTypes = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp'
  };
  if (!file || !allowedTypes[file.type]) {
    throw new Error('Selecciona una imagen JPG, PNG o WebP.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('La imagen debe pesar 5 MB o menos.');
  }

  const path = `${userId}/avatar-${Date.now()}.${allowedTypes[file.type]}`;
  const { error } = await supabase.storage.from('avatars').upload(path, file, {
    cacheControl: '3600',
    upsert: false
  });
  if (error) throw new Error(`No se pudo subir la foto: ${error.message}`);

  const { data } = supabase.storage.from('avatars').getPublicUrl(path);
  if (!data?.publicUrl) throw new Error('No se pudo obtener la URL de la foto subida.');
  return data.publicUrl;
}

// CONFIGURACIÓN DE PALETAS DE COLORES REACTIVAS
const TEMAS = {
  emerald: {
    primary: '#10b981',
    ring: 'ring-emerald-500/40',
    hoverRing: 'hover:ring-emerald-500/60',
    bgBtn: 'bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 shadow-emerald-500/20',
    textPrimary: 'text-emerald-400',
    gradient: 'from-emerald-500 to-teal-400',
    badge: 'bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30'
  },
  cyber: {
    primary: '#06b6d4',
    ring: 'ring-cyan-500/40',
    hoverRing: 'hover:ring-cyan-500/60',
    bgBtn: 'bg-gradient-to-r from-cyan-500 to-blue-500 text-slate-950 shadow-cyan-500/20',
    textPrimary: 'text-cyan-400',
    gradient: 'from-cyan-500 to-blue-500',
    badge: 'bg-cyan-500/15 text-cyan-400 ring-1 ring-cyan-500/30'
  },
  crimson: {
    primary: '#f43f5e',
    ring: 'ring-rose-500/40',
    hoverRing: 'hover:ring-rose-500/60',
    bgBtn: 'bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-rose-500/20',
    textPrimary: 'text-rose-400',
    gradient: 'from-rose-500 to-orange-500',
    badge: 'bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/30'
  },
  gold: {
    primary: '#f59e0b',
    ring: 'ring-amber-500/40',
    hoverRing: 'hover:ring-amber-500/60',
    bgBtn: 'bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 shadow-amber-500/20',
    textPrimary: 'text-amber-400',
    gradient: 'from-amber-400 to-yellow-500',
    badge: 'bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/30'
  }
};

const TEMAS_DISPONIBLES = [
  { id: 'emerald', nombre: 'Emerald Obsidian (Por defecto)', primary: '#10b981' },
  { id: 'cyber', nombre: 'Cyberpunk Volt', primary: '#06b6d4' },
  { id: 'crimson', nombre: 'Crimson Fire', primary: '#f43f5e' },
  { id: 'gold', nombre: 'Titanium Gold', primary: '#f59e0b' }
];

// HELPER DE CORREO DE ALTA GAMA
async function enviarNotificacionCorreo({ to, subject, titulo, cuerpoHtml, esAlerta = false }) {
  if (!to) return false;

  const colorBorde = esAlerta ? '#f43f5e' : '#10b981';
  const colorBadge = esAlerta ? 'rgba(244,63,94,0.15)' : 'rgba(16,185,129,0.15)';
  const colorTextoBadge = esAlerta ? '#fb7185' : '#34d399';
  const URL_PLATAFORMA = import.meta.env.VITE_APP_URL || 'https://coach-fit-app.vercel.app';

  const html = `
    <div style="font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;background-color:#030712;color:#f8fafc;padding:32px 16px;border-radius:24px;">
      <div style="max-width:520px;margin:0 auto;background:linear-gradient(145deg, #0f172a 0%, #090d16 100%);border:1px solid rgba(255,255,255,0.08);border-radius:24px;overflow:hidden;box-shadow:0 20px 40px rgba(0,0,0,0.6);">
        <div style="background:#020617;padding:24px 28px;border-bottom:1px solid rgba(255,255,255,0.06);display:flex;align-items:center;justify-content:space-between;">
          <div>
            <h1 style="margin:0;font-size:18px;font-weight:900;letter-spacing:-0.5px;color:#ffffff;">CC ATHLETICS</h1>
            <p style="margin:2px 0 0 0;font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:1.5px;color:${colorTextoBadge};">Carlos Curinao • Performance</p>
          </div>
          <div style="background:${colorBadge};border:1px solid ${colorBorde};padding:6px 12px;border-radius:12px;font-size:10px;font-weight:900;color:${colorTextoBadge};text-transform:uppercase;">
            ${esAlerta ? '⚠️ Aviso' : '🔥 Confirmado'}
          </div>
        </div>
        <div style="padding:28px;">
          <h2 style="margin:0 0 12px 0;font-size:20px;font-weight:900;color:#ffffff;line-height:1.3;">${titulo}</h2>
          <div style="background:#020617;border:1px solid rgba(255,255,255,0.06);padding:20px;border-radius:16px;font-size:14px;line-height:1.6;color:#cbd5e1;margin-top:16px;">
            ${cuerpoHtml}
          </div>
          <div style="margin-top:24px;text-align:center;">
            <a href="${URL_PLATAFORMA}" style="display:inline-block;background:linear-gradient(135deg, #10b981 0%, #06b6d4 100%);color:#020617;font-weight:900;font-size:12px;text-transform:uppercase;letter-spacing:1px;padding:12px 24px;border-radius:14px;text-decoration:none;box-shadow:0 8px 20px rgba(16,185,129,0.3);">
              Abrir Plataforma
            </a>
          </div>
        </div>
        <div style="background:#020617;padding:16px 28px;border-top:1px solid rgba(255,255,255,0.04);text-align:center;">
          <p style="margin:0;font-size:11px;color:#64748b;font-weight:600;">Este correo es meramente informativo. Por favor no respondas a esta casilla.</p>
        </div>
      </div>
    </div>
  `;

  try {
    const { error } = await supabase.functions.invoke('resend-email', {
      body: { to, subject, html }
    });
    if (error) {
      console.error('Error enviando correo:', error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Excepción al invocar función de correo:', err);
    return false;
  }
}

async function notificarAgenda(destinatarios, mensaje) {
  const correos = [...new Set(destinatarios.filter(Boolean))];
  const resultados = await Promise.all(correos.map(async (to) => ({
    to,
    enviado: await enviarNotificacionCorreo({ to, ...mensaje })
  })));
  return resultados.filter((resultado) => !resultado.enviado).map((resultado) => resultado.to);
}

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
  const parts = str.split(/[/-]/);
  if (parts.length === 3 && parts[2].length === 4) {
    return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
  }
  return str;
}

function formatFechaBonita(fechaStr) {
  if (!fechaStr) return '';
  const [y, m, d] = fechaStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('es-CL', { weekday: 'short', day: 'numeric', month: 'short' });
}

function parseRepetitionRange(minValue, maxValue, fallbackValue = 10) {
  const rangeValue = String(minValue ?? '').trim();
  const rangeMatch = rangeValue.match(/^(\d+)\s*(?:-|a|hasta)\s*(\d+)$/i);
  const explicitMax = maxValue !== null && String(maxValue).trim() !== '';
  const hasMin = rangeValue !== '';
  const hasMax = explicitMax || Boolean(rangeMatch);
  if (!hasMin && !hasMax) {
    const fallback = Number.parseInt(fallbackValue, 10);
    return { min: fallback, max: fallback };
  }
  const min = Number.parseInt(rangeMatch ? rangeMatch[1] : rangeValue, 10);
  const max = Number.parseInt(explicitMax ? maxValue : (rangeMatch ? rangeMatch[2] : rangeValue), 10);
  return {
    min: hasMin ? min : max,
    max: hasMax ? max : min
  };
}

function fechaLocalString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function generarFechasSemanales(fechaInicio, fechaFin, dias) {
  if (!fechaInicio || !fechaFin || fechaFin < fechaInicio || dias.length === 0) return [];

  const fechas = [];
  const cursor = new Date(`${fechaInicio}T12:00:00`);
  const limite = new Date(`${fechaFin}T12:00:00`);
  while (cursor <= limite) {
    if (dias.includes(cursor.getDay())) fechas.push(fechaLocalString(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return fechas;
}

function fechaHoraClase(fecha, hora = '23:59') {
  if (!fecha) return null;
  const date = new Date(`${fecha}T${(hora || '23:59').slice(0, 5)}:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

// ----------------------------------------------------
// MODAL DE GUÍA RÁPIDA
// ----------------------------------------------------
function HelpModal({ isOpen, onClose }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="max-w-lg w-full bg-slate-900 ring-1 ring-white/10 rounded-3xl p-6 sm:p-7 shadow-2xl relative space-y-5 max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/5 rounded-2xl text-emerald-400"><HelpCircle className="w-5 h-5" /></div>
            <div>
              <h3 className="text-lg font-black text-white">Guía Rápida • CC Athletics</h3>
              <p className="text-xs text-slate-400">Ecosistema de Alto Rendimiento ({APP_VERSION})</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-xl bg-white/5"><X className="w-4 h-4" /></button>
        </div>
        <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
          <div className="bg-slate-950/90 ring-1 ring-white/5 rounded-2xl p-4 space-y-1">
            <h4 className="font-bold text-white text-sm">⭐ Reseñas Validadas Post-Clase</h4>
            <p>El botón de valoración se habilitará únicamente cuando la clase programada haya finalizado.</p>
          </div>
          <div className="bg-slate-950/90 ring-1 ring-white/5 rounded-2xl p-4 space-y-1">
            <h4 className="font-bold text-white text-sm">⏰ Recordatorios Automáticos y Timer</h4>
            <p>Recibirás un correo 15 minutos antes de tu entrenamiento y verás un temporizador en vivo en tu panel.</p>
          </div>
        </div>
        <button onClick={onClose} className="w-full bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-black py-3.5 rounded-2xl text-xs shadow-lg active:scale-95 transition-all">¡Entendido!</button>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// MODAL DE RESEÑA ANTIFRAUDE (Validando que la clase haya finalizado)
// ----------------------------------------------------
function ReviewModal({ isOpen, onClose, reserva, tema, notify, onSubmitted }) {
  const [estrellas, setEstrellas] = useState(5);
  const [comentario, setComentario] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [ahora, setAhora] = useState(() => new Date());

  useEffect(() => {
    if (!isOpen) return undefined;
    const timeout = setTimeout(() => setAhora(new Date()), 0);
    const interval = setInterval(() => setAhora(new Date()), 30000);
    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, [isOpen]);

  if (!isOpen || !reserva) return null;

  const fechaClase = reserva.disponibilidad?.fecha;
  const horaFinClase = reserva.disponibilidad?.hora_fin || '23:59';
  const datetimeFin = fechaHoraClase(fechaClase, horaFinClase);
  const claseFinalizada = datetimeFin !== null && ahora >= datetimeFin;

  const enviarResena = async (e) => {
    e.preventDefault();
    if (!claseFinalizada) {
      appAlert('⚠️ No puedes valorar una clase que aún no ha finalizado.');
      return;
    }

    setEnviando(true);
    const { error } = await supabase.from('resenas_clases').insert([{
      reserva_id: reserva.id,
      alumno_id: reserva.alumno_id,
      estrellas,
      comentario: comentario.trim() || null
    }]);

    if (error) {
      if (error.code === '23505') {
        appAlert('Ya dejaste una reseña para esta clase.');
      } else {
        appAlert('Error al guardar la reseña: ' + error.message);
      }
    } else {
      notify('⭐ ¡Gracias por tu valoración!');
      onSubmitted?.(reserva.id, { estrellas, comentario: comentario.trim() || null });
      onClose();
    }
    setEnviando(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="max-w-md w-full bg-slate-900 ring-1 ring-white/20 rounded-3xl p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h3 className="text-base font-black text-white flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-400 fill-amber-400" /> Valorar Sesión
          </h3>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-xl bg-white/5"><X className="w-4 h-4" /></button>
        </div>

        <div className="bg-slate-950/80 ring-1 ring-white/5 rounded-2xl p-3 text-xs text-slate-300">
          <p className="font-bold text-white">📅 {formatFechaBonita(reserva.disponibilidad?.fecha)} • {reserva.disponibilidad?.hora_inicio?.slice(0, 5)} - {reserva.disponibilidad?.hora_fin?.slice(0, 5)}</p>
          <p className="text-slate-400 mt-0.5">📍 {reserva.disponibilidad?.ubicacion}</p>
        </div>

        {!claseFinalizada ? (
          <div className="bg-amber-500/10 ring-1 ring-amber-500/30 rounded-2xl p-4 text-center space-y-2">
            <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto animate-pulse" />
            <p className="text-xs font-bold text-amber-300">Esta clase aún no ha finalizado</p>
            <p className="text-[11px] text-slate-400">Podrás dejar tu reseña y estrellas una vez que concluya el horario programado.</p>
            <button onClick={onClose} className="mt-2 w-full bg-slate-800 text-white font-bold py-2.5 rounded-xl text-xs">Entendido</button>
          </div>
        ) : (
          <form onSubmit={enviarResena} className="space-y-4">
            <div className="text-center space-y-2">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Puntuación general</label>
              <div className="flex justify-center gap-2">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setEstrellas(num)}
                    className={`p-2 rounded-xl transition-transform active:scale-95 ${estrellas >= num ? 'text-amber-400 fill-amber-400 scale-110' : 'text-slate-600'}`}
                  >
                    <Star className="w-7 h-7 fill-current" />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Comentario o Feedback (Opcional)</label>
              <textarea
                rows="3"
                value={comentario}
                onChange={(e) => setComentario(e.target.value)}
                placeholder="¿Qué tal estuvo el ritmo, las cargas o la guía del coach?"
                className="w-full bg-slate-950 ring-1 ring-white/10 rounded-2xl p-3 text-xs text-white focus:outline-none focus:ring-emerald-500"
              />
            </div>

            <button type="submit" disabled={enviando} className={`w-full bg-gradient-to-r ${tema.gradient} text-slate-950 font-black py-3 rounded-2xl text-xs active:scale-95 transition-all shadow-lg`}>
              Enviar Valoración
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function StudentClassHistoryModal({ reserva, valoracion, onClose }) {
  if (!reserva) return null;

  const disponibilidad = reserva.disponibilidad || {};
  const fechaReserva = reserva.created_at ? new Date(reserva.created_at) : null;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div role="dialog" aria-modal="true" aria-labelledby="class-history-title" className="w-full max-w-lg space-y-5 rounded-3xl bg-slate-900 p-6 shadow-2xl ring-1 ring-white/20">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <h3 id="class-history-title" className="text-base font-black text-white">Historial de clase</h3>
            <p className="mt-1 text-xs text-slate-400">Información de tu clase finalizada</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Cerrar historial" className="rounded-xl bg-white/5 p-1.5 text-slate-400 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 rounded-2xl bg-slate-950/80 p-4 ring-1 ring-white/5">
          <div className="flex items-start gap-3">
            <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Fecha y horario</p>
              <p className="mt-1 text-sm font-bold text-white">
                {formatFechaBonita(disponibilidad.fecha)} • {disponibilidad.hora_inicio?.slice(0, 5)} - {disponibilidad.hora_fin?.slice(0, 5)}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Ubicación</p>
              <p className="mt-1 text-sm text-slate-200">{disponibilidad.ubicacion || 'Sin ubicación registrada'}</p>
              <p className="mt-1 text-xs text-slate-400">Modalidad: {disponibilidad.modalidad || 'Presencial'}</p>
              {disponibilidad.ubicacion && (
                <a
                  href={getGoogleMapsUrl(disponibilidad.ubicacion)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-cyan-300 hover:text-cyan-200"
                >
                  Abrir ubicación en mapa <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
          {fechaReserva && Number.isFinite(fechaReserva.getTime()) && (
            <p className="border-t border-white/10 pt-3 text-xs text-slate-400">
              Reserva registrada: {fechaReserva.toLocaleString('es-CL', { dateStyle: 'medium', timeStyle: 'short' })}
            </p>
          )}
        </div>

        <div className="rounded-2xl bg-slate-950/80 p-4 ring-1 ring-white/5">
          <h4 className="text-sm font-bold text-white">Tu valoración</h4>
          {valoracion ? (
            <>
              <div className="mt-2 flex items-center gap-1" aria-label={`${valoracion.estrellas} de 5 estrellas`}>
                {[1, 2, 3, 4, 5].map((estrella) => (
                  <Star key={estrella} className={`h-4 w-4 ${estrella <= valoracion.estrellas ? 'fill-amber-400 text-amber-400' : 'text-slate-700'}`} />
                ))}
                <span className="ml-1 text-xs text-slate-300">{valoracion.estrellas}/5</span>
              </div>
              <p className="mt-2 text-sm text-slate-300">{valoracion.comentario || 'Sin comentario.'}</p>
            </>
          ) : (
            <p className="mt-2 text-xs text-slate-400">No registraste una valoración para esta clase.</p>
          )}
        </div>

        <button type="button" onClick={onClose} className="w-full rounded-xl bg-slate-800 py-3 text-xs font-bold text-white hover:bg-slate-700">
          Cerrar
        </button>
      </div>
    </div>
  );
}

function WorkoutResultModal({ plan, onClose, onSubmit, tema, guardando }) {
  const [series, setSeries] = useState(String(plan?.series || 1));
  const [repeticiones, setRepeticiones] = useState(String(plan?.repeticiones || 1));
  const [pesoKg, setPesoKg] = useState(
    plan?.peso_objetivo_kg == null ? '' : String(plan.peso_objetivo_kg)
  );
  const [rpe, setRpe] = useState(String(plan?.rpe_objetivo || 8));
  const [sensacion, setSensacion] = useState('');

  if (!plan) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-slate-900 ring-1 ring-white/20 rounded-3xl p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <h3 className="text-base font-black text-white">Registrar entrenamiento realizado</h3>
            <p className={`text-xs font-bold mt-1 ${tema.textPrimary}`}>{plan.ejercicio}</p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-xl bg-white/5"><X className="w-4 h-4" /></button>
        </div>

        <p className="text-xs text-slate-400">
          Tu coach indicó {plan.series} × {plan.repeticiones_min || plan.repeticiones}
          {(plan.repeticiones_max || plan.repeticiones) !== (plan.repeticiones_min || plan.repeticiones)
            ? `–${plan.repeticiones_max}`
            : ''} reps
          {plan.peso_objetivo_kg != null ? ` con ${plan.peso_objetivo_kg} kg` : ''}. Registra lo que realmente hiciste.
        </p>

        <form onSubmit={(e) => onSubmit(e, { series, repeticiones, pesoKg, rpe, sensacion })} className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <label className="text-[10px] font-bold uppercase text-slate-400">Series realizadas
              <input type="number" min="1" step="1" required value={series} onChange={(e) => setSeries(e.target.value)} className="mt-1 w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-3 py-2.5 text-sm text-white" />
            </label>
            <label className="text-[10px] font-bold uppercase text-slate-400">Reps realizadas
              <input type="number" min="1" step="1" required value={repeticiones} onChange={(e) => setRepeticiones(e.target.value)} className="mt-1 w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-3 py-2.5 text-sm text-white" />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="text-[10px] font-bold uppercase text-slate-400">Peso real (kg)
              <input type="number" min="0" step="0.5" required value={pesoKg} onChange={(e) => setPesoKg(e.target.value)} className="mt-1 w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-3 py-2.5 text-sm text-white" />
            </label>
            <label className="text-[10px] font-bold uppercase text-slate-400">Esfuerzo (RPE)
              <input type="number" min="1" max="10" step="1" required value={rpe} onChange={(e) => setRpe(e.target.value)} className="mt-1 w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-3 py-2.5 text-sm text-white" />
            </label>
          </div>
          <textarea rows="2" value={sensacion} onChange={(e) => setSensacion(e.target.value)} placeholder="Sensación o comentario (opcional)" className="w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-3 py-2.5 text-sm text-white" />
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="flex-1 bg-slate-800 text-white font-bold py-3 rounded-xl text-xs">Volver</button>
            <button type="submit" disabled={guardando} className={`flex-1 bg-gradient-to-r ${tema.gradient} text-slate-950 font-black py-3 rounded-xl text-xs disabled:opacity-50`}>
              {guardando ? 'Guardando...' : 'Guardar resultado'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// MODAL DE CANCELACIÓN CON MOTIVO Y REPOSICIÓN (Para el Coach)
// ----------------------------------------------------
function CoachCancelModal({ isOpen, onClose, reserva, onConfirm }) {
  const [motivo, setMotivo] = useState('');
  const [reposicion, setReposicion] = useState('');

  if (!isOpen || !reserva) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm(motivo, reposicion);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="max-w-md w-full bg-slate-900 ring-1 ring-rose-500/40 rounded-3xl p-6 shadow-2xl space-y-4">
        <h3 className="text-lg font-black text-white flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-rose-400" /> Cancelar sesión de alumno
        </h3>
        <p className="text-xs text-slate-300">
          Redacta el motivo y la nota de reposición para <strong className="text-white">{reserva.profiles?.nombre}</strong>.
        </p>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Motivo de Cancelación</label>
            <input
              type="text"
              required
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Ej. Imprevisto médico, ajuste de horario"
              className="w-full bg-slate-950 ring-1 ring-white/10 rounded-2xl px-4 py-2.5 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Detalle de Reposición / Reprogramación</label>
            <textarea
              rows="3"
              required
              value={reposicion}
              onChange={(e) => setReposicion(e.target.value)}
              placeholder="Ej. La clase se repondrá este jueves a las 10:00 o te escribiré para coordinar."
              className="w-full bg-slate-950 ring-1 ring-white/10 rounded-2xl px-4 py-2.5 text-xs text-white"
            />
          </div>
          <div className="flex gap-2 pt-2">
            <button type="submit" className="flex-1 bg-rose-500 hover:bg-rose-400 text-white font-black py-3 rounded-2xl text-xs active:scale-95 transition-all">
              Confirmar y Enviar Aviso
            </button>
            <button type="button" onClick={onClose} className="px-4 py-3 bg-slate-800 text-slate-300 font-bold rounded-2xl text-xs">
              Volver
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CoachStandbyModal({ isOpen, onClose, reserva, onConfirm }) {
  const [motivo, setMotivo] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (!isOpen || !reserva) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEnviando(true);
    await onConfirm(motivo.trim(), mensaje.trim());
    setEnviando(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div role="dialog" aria-modal="true" aria-label="Poner clase en standby" className="max-w-md w-full bg-slate-900 ring-1 ring-amber-500/40 rounded-3xl p-6 shadow-2xl space-y-4">
        <h3 className="text-lg font-black text-white flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-400" /> Poner clase en standby
        </h3>
        <p className="text-xs text-slate-300">
          La clase de <strong className="text-white">{reserva.profiles?.nombre}</strong> quedará pendiente de reprogramar y se le enviará un aviso con tu mensaje.
        </p>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Motivo</label>
            <input
              type="text"
              required
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Ej. Lesión, corte de luz, imprevisto personal"
              className="w-full bg-slate-950 ring-1 ring-white/10 rounded-2xl px-4 py-2.5 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Mensaje para el alumno</label>
            <textarea
              rows="3"
              required
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
              placeholder="Ej. Hoy no pude completar la clase. Te escribiré para coordinar la nueva fecha."
              className="w-full bg-slate-950 ring-1 ring-white/10 rounded-2xl px-4 py-2.5 text-xs text-white"
            />
          </div>
          <div className="flex gap-2 pt-2">
            <button type="submit" disabled={enviando} className="flex-1 min-h-[44px] bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-black py-3 rounded-2xl text-xs active:scale-95 transition-all">
              {enviando ? 'Enviando…' : 'Poner en standby y avisar'}
            </button>
            <button type="button" onClick={onClose} className="px-4 py-3 min-h-[44px] bg-slate-800 text-slate-300 font-bold rounded-2xl text-xs">
              Volver
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CoachRescheduleModal({ isOpen, onClose, reserva, onConfirm }) {
  const [fecha, setFecha] = useState('');
  const [horaInicio, setHoraInicio] = useState(reserva?.disponibilidad?.hora_inicio?.slice(0, 5) || '');
  const [horaFin, setHoraFin] = useState(reserva?.disponibilidad?.hora_fin?.slice(0, 5) || '');
  const [nota, setNota] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (!isOpen || !reserva) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEnviando(true);
    await onConfirm({ fecha, horaInicio, horaFin, nota: nota.trim() });
    setEnviando(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div role="dialog" aria-modal="true" aria-label="Reprogramar clase" className="max-w-md w-full bg-slate-900 ring-1 ring-lime-400/40 rounded-3xl p-6 shadow-2xl space-y-4">
        <h3 className="text-lg font-black text-white flex items-center gap-2">
          <Calendar className="w-5 h-5 text-lime-300" /> Reprogramar clase
        </h3>
        <p className="text-xs text-slate-300">
          Elige la nueva fecha para <strong className="text-white">{reserva.profiles?.nombre}</strong>. Se le avisará por correo y la clase volverá a la agenda.
        </p>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Nueva fecha</label>
            <input
              type="date"
              required
              min={fechaLocalString()}
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="w-full bg-slate-950 ring-1 ring-white/10 rounded-2xl px-4 py-2.5 text-xs text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Inicio</label>
              <input type="time" required value={horaInicio} onChange={(e) => setHoraInicio(e.target.value)} className="w-full bg-slate-950 ring-1 ring-white/10 rounded-2xl px-4 py-2.5 text-xs text-white" />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Término</label>
              <input type="time" required value={horaFin} onChange={(e) => setHoraFin(e.target.value)} className="w-full bg-slate-950 ring-1 ring-white/10 rounded-2xl px-4 py-2.5 text-xs text-white" />
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Nota para el alumno (opcional)</label>
            <textarea
              rows="2"
              value={nota}
              onChange={(e) => setNota(e.target.value)}
              placeholder="Ej. Llega 10 minutos antes para calentar."
              className="w-full bg-slate-950 ring-1 ring-white/10 rounded-2xl px-4 py-2.5 text-xs text-white"
            />
          </div>
          <div className="flex gap-2 pt-2">
            <button type="submit" disabled={enviando} className="flex-1 min-h-[44px] bg-lime-400 hover:bg-lime-300 disabled:opacity-60 text-slate-950 font-black py-3 rounded-2xl text-xs active:scale-95 transition-all">
              {enviando ? 'Reprogramando…' : 'Confirmar nueva fecha y avisar'}
            </button>
            <button type="button" onClick={onClose} className="px-4 py-3 min-h-[44px] bg-slate-800 text-slate-300 font-bold rounded-2xl text-xs">
              Volver
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CoachAvailabilityEditModal({ block, tema, onClose, onSave }) {
  const [fecha, setFecha] = useState(block?.fecha || '');
  const [horaInicio, setHoraInicio] = useState(block?.hora_inicio?.slice(0, 5) || '');
  const [horaFin, setHoraFin] = useState(block?.hora_fin?.slice(0, 5) || '');
  const [ubicacion, setUbicacion] = useState(block?.ubicacion || '');
  const [modalidad, setModalidad] = useState(block?.modalidad || 'Presencial');
  const [cupos, setCupos] = useState(String(block?.cupos_max || 1));

  if (!block) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(block, { fecha, hora_inicio: horaInicio, hora_fin: horaFin, ubicacion, modalidad, cupos_max: Number(cupos) });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-lg space-y-4 rounded-3xl bg-slate-900 p-6 shadow-2xl ring-1 ring-white/20">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <h3 className="text-base font-black text-white">Editar bloque de agenda</h3>
            <p className="mt-1 text-xs text-slate-400">Si hay alumnos asignados, recibirán un correo con el cambio.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-xl bg-white/5 p-1.5 text-slate-400 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <label className="block text-[10px] font-bold uppercase text-slate-400">Fecha
            <input type="date" min={fechaLocalString()} required value={fecha} onChange={(e) => setFecha(e.target.value)} className="mt-1 w-full rounded-xl bg-slate-950 px-3 py-2.5 text-sm text-white ring-1 ring-white/10" />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="text-[10px] font-bold uppercase text-slate-400">Hora de inicio
              <input type="time" required value={horaInicio} onChange={(e) => setHoraInicio(e.target.value)} className="mt-1 w-full rounded-xl bg-slate-950 px-3 py-2.5 text-sm text-white ring-1 ring-white/10" />
            </label>
            <label className="text-[10px] font-bold uppercase text-slate-400">Hora de término
              <input type="time" required value={horaFin} onChange={(e) => setHoraFin(e.target.value)} className="mt-1 w-full rounded-xl bg-slate-950 px-3 py-2.5 text-sm text-white ring-1 ring-white/10" />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <select value={modalidad} onChange={(e) => setModalidad(e.target.value)} className="w-full rounded-xl bg-slate-950 px-3 py-2.5 text-xs text-white ring-1 ring-white/10">
              <option value="Presencial">Presencial</option>
              <option value="Online">Online</option>
            </select>
            <input type="number" min="1" max="50" required value={cupos} onChange={(e) => setCupos(e.target.value)} placeholder="Cupos máximos" className="w-full rounded-xl bg-slate-950 px-3 py-2.5 text-sm text-white ring-1 ring-white/10" />
          </div>
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold uppercase text-slate-400">
              Ubicación de la clase
              <input
                type="text"
                required
                value={ubicacion}
                onChange={(e) => setUbicacion(e.target.value)}
                placeholder="Escribe una dirección o pega un enlace de Google Maps"
                className="mt-1 w-full rounded-xl bg-slate-950 px-3 py-2.5 text-sm text-white ring-1 ring-white/10"
              />
            </label>
            <p className="text-[11px] text-slate-400">Puedes indicar la dirección o pegar un enlace compartido de Google Maps.</p>
            {ubicacion.trim() && (
              <a
                href={getGoogleMapsUrl(ubicacion)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-cyan-300 hover:text-cyan-200"
              >
                Verificar ubicación en Google Maps <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
          <div className="flex gap-2 pt-2">
            <button type="button" onClick={onClose} className="flex-1 rounded-xl bg-slate-800 py-3 text-xs font-bold text-white">Cancelar</button>
            <button type="submit" className={`flex-1 rounded-xl bg-gradient-to-r ${tema.gradient} py-3 text-xs font-black text-slate-950`}>Guardar cambios</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// GRÁFICO DE PROGRESIÓN DE FUERZA
// ----------------------------------------------------
function ProgressChart({ records, tema }) {
  const ejerciciosUnicos = useMemo(() => [...new Set(records.map((r) => r.ejercicio))], [records]);
  const [selectedEx, setSelectedEx] = useState('');

  const activeEx = ejerciciosUnicos.includes(selectedEx) ? selectedEx : (ejerciciosUnicos[0] || '');

  const datosFiltrados = useMemo(() => records.filter((r) => r.ejercicio === activeEx).slice().reverse(), [records, activeEx]);
  if (records.length === 0) return null;

  const maxPeso = Math.max(...datosFiltrados.map((d) => Number(d.peso_kg) || 0), 1);
  const minPeso = Math.min(...datosFiltrados.map((d) => Number(d.peso_kg) || 0));
  const width = 520, height = 165, padX = 28, padY = 28;

  const points = datosFiltrados.map((item, idx) => {
    const x = datosFiltrados.length === 1 ? width / 2 : padX + (idx / (datosFiltrados.length - 1)) * (width - padX * 2);
    const range = maxPeso - minPeso || 10;
    const normalized = (Number(item.peso_kg) - minPeso) / range;
    const y = datosFiltrados.length === 1 ? height / 2 : height - padY - normalized * (height - padY * 2);
    return { x, y, peso: item.peso_kg, fecha: item.fecha };
  });

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPoints = points.length > 1 ? `${points[0].x},${height - 8} ${polylinePoints} ${points[points.length - 1].x},${height - 8}` : '';

  return (
    <div className="bg-[#121820]/85 backdrop-blur-xl ring-1 ring-white/[0.08] border-t border-white/[0.10] rounded-3xl p-5 sm:p-6 space-y-4 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className={`text-[10px] font-black uppercase tracking-widest ${tema.textPrimary} flex items-center gap-1.5`}><Activity className="w-3.5 h-3.5" /> Analítica de Rendimiento</span>
          <h4 className="text-base font-black text-white mt-0.5">Curva de Fuerza (PRs)</h4>
        </div>
        <div className="flex items-center gap-2 bg-amber-500/15 ring-1 ring-amber-500/30 px-3.5 py-1.5 rounded-2xl">
          <Trophy className="w-4 h-4 text-amber-400" /><span className="text-xs font-black text-amber-300">Récord: {maxPeso} kg</span>
        </div>
      </div>
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {ejerciciosUnicos.map((ex) => (
          <button key={ex} type="button" onClick={() => setSelectedEx(ex)} className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${selectedEx === ex ? `bg-gradient-to-r ${tema.gradient} text-slate-950 shadow-md` : 'bg-slate-950 text-slate-400 hover:text-white'}`}>{ex}</button>
        ))}
      </div>
      <div className="bg-[#040812] ring-1 ring-white/5 rounded-2xl p-4 overflow-hidden">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-40 overflow-visible">
          <defs>
            <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={tema.primary} stopOpacity="0.4" /><stop offset="100%" stopColor={tema.primary} stopOpacity="0.0" />
            </linearGradient>
          </defs>
          {areaPoints && <polygon points={areaPoints} fill="url(#chartGlow)" />}
          {points.length > 1 && <polyline fill="none" stroke={tema.primary} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" points={polylinePoints} />}
          {points.map((p, i) => (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r="6" fill="#03060c" stroke={tema.primary} strokeWidth="3" />
              <text x={p.x} y={p.y - 13} textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="900">{p.peso}kg</text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// COMPONENTE PRINCIPAL
// ----------------------------------------------------
export default function App() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const [authMode, setAuthMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [authError, setAuthError] = useState(null);
  const [authMessage, setAuthMessage] = useState(null);
  const [logoutFarewell, setLogoutFarewell] = useState(null);

  const [currentView, setCurrentView] = useState('app');
  const [globalToast, setGlobalToast] = useState(null);
  const [showHelpModal, setShowHelpModal] = useState(false);

  const [showInactivityWarning, setShowInactivityWarning] = useState(false);
  const inactivityTimerRef = useRef(null);
  const warningTimerRef = useRef(null);
  const IDLE_LIMIT_MS = 14 * 60 * 1000;
  const WARNING_LIMIT_MS = 1 * 60 * 1000;

  const temaActual = TEMAS[profile?.tema_color] || TEMAS.emerald;

  const toastTimerRef = useRef(null);
  const notify = useCallback((msg, type = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setGlobalToast({ msg, type });
    const duracion = 3500 + Math.min(String(msg).length * 30, 6500);
    toastTimerRef.current = setTimeout(() => setGlobalToast(null), duracion);
  }, []);

  useEffect(() => {
    toastBridge = notify;
    return () => { toastBridge = null; };
  }, [notify]);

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
      if (session) {
        setLogoutFarewell(null);
        fetchProfile(session.user.id);
      } else {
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

      warningTimerRef.current = setTimeout(() => setShowInactivityWarning(true), IDLE_LIMIT_MS);
      inactivityTimerRef.current = setTimeout(async () => {
        await supabase.auth.signOut();
        setShowInactivityWarning(false);
        setLogoutFarewell('Tu sesión se cerró automáticamente por inactividad.');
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
  }, [session, showInactivityWarning, IDLE_LIMIT_MS, WARNING_LIMIT_MS]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError(null);
    setAuthMessage(null);
    setLogoutFarewell(null);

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
        setAuthMessage('Solicitud aceptada. Si el correo está registrado, recibirás instrucciones. Revisa también spam y Promociones; la app no puede confirmar la entrega.');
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
    const userName = profile?.nombre?.split(' ')[0] || 'Alumno';
    await supabase.auth.signOut();
    setCurrentView('app');
    setAuthMode('login');
    setAuthError(null);
    setAuthMessage(null);
    setLogoutFarewell(`¡Hasta pronto, ${userName}! Sesión cerrada correctamente. Nos vemos en el próximo entreno 💪`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#03060c] flex items-center justify-center text-white font-sans">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-3xl bg-emerald-500/10 ring-1 ring-emerald-500/30 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Dumbbell className="w-8 h-8 text-emerald-400 animate-bounce" />
          </div>
          <span className="text-xs font-black tracking-widest uppercase text-slate-400">CC Athletics • {APP_VERSION}</span>
        </div>
      </div>
    );
  }

  if (authMode === 'recovery') {
    return (
      <div className="min-h-screen bg-[#03060c] flex items-center justify-center p-4 text-slate-100 font-sans relative overflow-hidden">
        <div className="max-w-md w-full bg-slate-900/80 backdrop-blur-xl ring-1 ring-white/10 rounded-3xl p-8 shadow-2xl relative z-10">
          <div className="text-center mb-6">
            <div className="inline-flex p-3.5 bg-emerald-500/10 ring-1 ring-emerald-500/20 rounded-2xl text-emerald-400 mb-3">
              <KeyRound className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-black tracking-tight">Nueva Contraseña</h1>
          </div>
          {authError && <div className="mb-4 p-3 bg-rose-500/10 ring-1 ring-rose-500/20 text-rose-400 text-xs rounded-xl">{authError}</div>}
          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <input
              type="password"
              minLength={6}
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Nueva clave"
              className="w-full bg-[#090d12]/90 ring-1 ring-white/[0.07] rounded-2xl px-4 py-3.5 text-sm text-white"
            />
            <button type="submit" className="w-full bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-black py-3.5 rounded-2xl">
              Guardar Nueva Clave
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="auth-screen-enter min-h-screen bg-[#0b0f14] flex items-center justify-center px-4 py-6 sm:p-8 text-slate-100 font-sans relative overflow-hidden">
        <div className="auth-orb auth-orb-lime absolute -top-40 -left-28 w-[460px] h-[460px] bg-lime-400/10 rounded-full blur-[140px] pointer-events-none" />
        <div className="auth-orb auth-orb-orange absolute -bottom-40 -right-28 w-[480px] h-[480px] bg-orange-500/10 rounded-full blur-[140px] pointer-events-none" />

        <div className="relative z-10 w-full max-w-6xl grid md:grid-cols-[1.05fr_0.95fr] gap-5 lg:gap-7 items-stretch">
          {logoutFarewell && (
            <div className="md:col-span-2 bg-slate-900/90 backdrop-blur-xl ring-1 ring-lime-400/30 rounded-2xl p-4 shadow-xl flex items-start gap-3 animate-fadeIn">
              <div className="p-2 bg-lime-400/10 rounded-xl text-lime-300 shrink-0 mt-0.5">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-bold text-white">Sesión Finalizada</p>
                <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">{logoutFarewell}</p>
              </div>
              <button onClick={() => setLogoutFarewell(null)} className="text-slate-500 hover:text-white text-xs font-bold px-1.5">✕</button>
            </div>
          )}

          <section
            className="auth-panel-enter auth-panel-shine relative min-h-[260px] md:min-h-[610px] overflow-hidden rounded-[2rem] ring-1 ring-lime-300/20 bg-slate-950 shadow-2xl shadow-black/40"
            style={{
              backgroundImage: 'radial-gradient(circle at 82% 18%, rgba(163,230,53,.2), transparent 28%), radial-gradient(circle at 4% 92%, rgba(249,115,22,.14), transparent 34%), repeating-linear-gradient(135deg, rgba(255,255,255,.025) 0px, rgba(255,255,255,.025) 1px, transparent 1px, transparent 14px), linear-gradient(145deg, #121a1d, #070a0d 62%)'
            }}
          >
            <div className="auth-watermark-float absolute -right-8 -bottom-10 text-lime-300/[0.07] rotate-[-18deg] pointer-events-none">
              <Dumbbell className="w-64 h-64 sm:w-80 sm:h-80" strokeWidth={1.2} />
            </div>
            <div className="auth-circle-pulse absolute right-10 top-20 w-40 h-40 rounded-full border border-lime-200/10 pointer-events-none" />
            <div className="auth-circle-pulse auth-circle-delay absolute right-16 top-26 w-28 h-28 rounded-full border border-orange-200/10 pointer-events-none" />
            <div className="relative z-10 min-h-[260px] md:min-h-[610px] p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-8">
              <div className="auth-intro-item auth-intro-delay-1 inline-flex items-center gap-2 self-start rounded-full border border-lime-300/20 bg-black/25 px-3 py-1.5 text-[10px] sm:text-xs font-black uppercase tracking-[0.18em] text-lime-200">
                <Dumbbell className="w-4 h-4" /> CC Athletics · Performance
              </div>
              <div className="max-w-lg">
                <p className="auth-intro-item auth-intro-delay-2 text-xs font-black uppercase tracking-[0.24em] text-orange-300">Tu entrenamiento, con propósito</p>
                <h1 className="auth-intro-item auth-intro-delay-3 mt-3 text-4xl sm:text-5xl lg:text-6xl font-black uppercase leading-[0.95] tracking-tight text-white">
                  Fuerte hoy.
                  <br />
                  <span className="text-lime-300">Más fuerte mañana.</span>
                </h1>
                <p className="auth-intro-item auth-intro-delay-4 mt-4 max-w-md text-sm sm:text-base leading-relaxed text-slate-300">
                  Organiza tus clases, sigue tus cargas y celebra cada avance desde un solo lugar.
                </p>
              </div>
              <CoachProfileCard compact className="auth-intro-item auth-intro-delay-5" />
              <div className="flex flex-wrap gap-2">
                <span className="auth-intro-item auth-intro-delay-6 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs font-bold text-slate-200">
                  <Calendar className="w-4 h-4 text-lime-300" /> Agenda 24/7
                </span>
                <span className="auth-intro-item auth-intro-delay-7 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs font-bold text-slate-200">
                  <TrendingUp className="w-4 h-4 text-orange-300" /> Progreso y PRs
                </span>
              </div>
            </div>
          </section>

          <div className="flex items-center">
            <div className="auth-panel-enter auth-panel-delay w-full bg-[#121820]/90 backdrop-blur-2xl ring-1 ring-white/[0.08] border-t border-white/[0.12] rounded-[2rem] p-6 sm:p-8 shadow-2xl shadow-black/40">
              <div className="auth-intro-item auth-intro-delay-1 flex items-center gap-3 mb-6">
                <div className="auth-brand-icon p-2.5 rounded-2xl bg-lime-400/10 ring-1 ring-lime-300/20 text-lime-300">
                  <Dumbbell className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.18em] text-lime-200">CC Athletics</p>
                  <p className="text-[10px] font-bold text-slate-400 mt-0.5">Carlos Curinao · Performance</p>
                </div>
              </div>
              <div className="auth-intro-item auth-intro-delay-2 mb-6">
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                  {authMode === 'login' ? 'Bienvenido de vuelta' : authMode === 'signup' ? 'Comienza tu progreso' : 'Recupera tu acceso'}
                </h2>
                <p className="text-sm text-slate-300 mt-1.5">
                  {authMode === 'login' ? 'Inicia sesión y vuelve a tu entrenamiento.' : authMode === 'signup' ? 'Crea tu cuenta para entrenar con seguimiento.' : 'Te enviaremos un enlace para restablecer tu clave.'}
                </p>
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mt-2">{APP_VERSION}</p>
              </div>

              {authMode !== 'forgot' && (
                <div className="auth-intro-item auth-intro-delay-3 grid grid-cols-2 gap-1.5 bg-slate-950 p-1.5 rounded-2xl ring-1 ring-white/10 mb-6">
                  <button
                    type="button"
                    onClick={() => { setAuthMode('login'); setAuthError(null); setAuthMessage(null); }}
                    className={`py-3 rounded-xl text-sm font-black transition-all ${
                      authMode === 'login' ? 'bg-gradient-to-r from-lime-300 to-emerald-400 text-slate-950 shadow-lg shadow-lime-500/15' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    Iniciar sesión
                  </button>
                  <button
                    type="button"
                    onClick={() => { setAuthMode('signup'); setAuthError(null); setAuthMessage(null); }}
                    className={`py-3 rounded-xl text-sm font-black transition-all ${
                      authMode === 'signup' ? 'bg-gradient-to-r from-lime-300 to-emerald-400 text-slate-950 shadow-lg shadow-lime-500/15' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    Crear cuenta
                  </button>
                </div>
              )}

              {authError && (
                <div className="mb-4 p-3.5 bg-rose-500/10 ring-1 ring-rose-500/25 text-rose-200 text-sm rounded-2xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                  <span>{authError}</span>
                </div>
              )}

              {authMessage && (
                <div className="mb-4 p-3.5 bg-emerald-500/10 ring-1 ring-emerald-500/25 text-emerald-200 text-sm rounded-2xl flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-400" />
                  <span>{authMessage}</span>
                </div>
              )}

              <form onSubmit={handleAuth} className="auth-intro-item auth-intro-delay-4 space-y-4">
                {authMode === 'signup' && (
                  <>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">Nombre completo</label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          required
                          value={nombre}
                          onChange={(e) => setNombre(e.target.value)}
                          placeholder="Ej. Andrés Manzanilla"
                          className="w-full bg-slate-950/90 ring-1 ring-white/15 rounded-2xl pl-10 pr-4 py-3.5 text-base text-white focus:outline-none focus:ring-2 focus:ring-lime-300/70"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">WhatsApp (opcional)</label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="tel"
                          value={telefono}
                          onChange={(e) => setTelefono(e.target.value)}
                          placeholder="+56 9 1234 5678"
                          className="w-full bg-slate-950/90 ring-1 ring-white/15 rounded-2xl pl-10 pr-4 py-3.5 text-base text-white focus:outline-none focus:ring-2 focus:ring-lime-300/70"
                        />
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">Correo electrónico</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="atleta@correo.com"
                      className="w-full bg-slate-950/90 ring-1 ring-white/15 rounded-2xl pl-10 pr-4 py-3.5 text-base text-white focus:outline-none focus:ring-2 focus:ring-lime-300/70"
                    />
                  </div>
                </div>

                {authMode !== 'forgot' && (
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">Contraseña</label>
                      {authMode === 'login' && (
                        <button
                          type="button"
                          onClick={() => { setAuthMode('forgot'); setAuthError(null); setAuthMessage(null); }}
                          className="text-xs font-bold text-lime-300 hover:text-lime-200"
                        >
                          ¿Olvidaste tu clave?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-slate-950/90 ring-1 ring-white/15 rounded-2xl pl-10 pr-11 py-3.5 text-base text-white focus:outline-none focus:ring-2 focus:ring-lime-300/70"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-lime-200"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="group w-full min-h-12 bg-gradient-to-r from-lime-300 via-emerald-400 to-lime-300 bg-[length:200%_100%] bg-left hover:bg-right text-slate-950 font-black py-3.5 rounded-2xl transition-all shadow-lg shadow-lime-500/20 hover:shadow-xl hover:shadow-lime-500/30 active:scale-[0.98] flex items-center justify-center gap-2 mt-2"
                >
                  {authMode === 'login' && (
                    <>
                      <span>Entrar a entrenar</span>
                      <ChevronRight className="w-4 h-4 stroke-[3] transition-transform group-hover:translate-x-1" />
                    </>
                  )}
                  {authMode === 'signup' && 'Crear cuenta de alumno'}
                  {authMode === 'forgot' && 'Enviar enlace de recuperación'}
                </button>
              </form>

              {authMode === 'forgot' && (
                <div className="mt-5 border-t border-white/10 pt-4">
                  <p className="mb-4 text-center text-xs leading-relaxed text-slate-400">
                    Si no llega, verifica el SMTP y que la URL de esta aplicación esté permitida en las URLs de redirección de Supabase Auth.
                  </p>
                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => { setAuthMode('login'); setAuthError(null); setAuthMessage(null); }}
                      className="text-sm font-bold text-slate-300 hover:text-lime-200"
                    >
                      ← Volver a iniciar sesión
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#0b0f14] text-slate-100 flex flex-col font-sans selection:bg-lime-400 selection:text-slate-950 relative pb-28 sm:pb-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-56 -left-40 h-[480px] w-[480px] rounded-full bg-lime-400/[0.07] blur-[140px]" />
        <div className="absolute top-[38rem] -right-48 h-[520px] w-[520px] rounded-full bg-orange-500/[0.05] blur-[150px]" />
      </div>
      {globalToast && (() => {
        const estilos = {
          success: { Icon: Check, ring: 'ring-white/20', chip: `bg-gradient-to-r ${temaActual.gradient} text-slate-950` },
          error: { Icon: AlertCircle, ring: 'ring-red-500/50', chip: 'bg-red-500 text-white' },
          warning: { Icon: AlertTriangle, ring: 'ring-amber-500/50', chip: 'bg-amber-400 text-slate-950' },
          info: { Icon: Info, ring: 'ring-sky-500/50', chip: 'bg-sky-500 text-white' }
        };
        const { Icon, ring, chip } = estilos[globalToast.type] || estilos.success;
        return (
          <div
            role={globalToast.type === 'error' ? 'alert' : 'status'}
            aria-live={globalToast.type === 'error' ? 'assertive' : 'polite'}
            className={`fixed top-20 right-4 left-4 sm:left-auto sm:right-8 sm:max-w-md z-50 bg-slate-900/95 backdrop-blur-2xl ring-1 ${ring} text-white pl-4 pr-3 py-3.5 rounded-2xl shadow-2xl flex items-start gap-3 text-xs font-bold animate-fadeIn`}
          >
            <div className={`w-6 h-6 rounded-full ${chip} flex items-center justify-center shrink-0`}>
              <Icon className="w-4 h-4 stroke-[3]" />
            </div>
            <span className="flex-1 whitespace-pre-line break-words pt-1">{globalToast.msg}</span>
            <button
              type="button"
              aria-label="Cerrar notificación"
              onClick={() => setGlobalToast(null)}
              className="shrink-0 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })()}

      {showInactivityWarning && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-slate-900 ring-1 ring-amber-500/40 rounded-3xl p-6 shadow-2xl text-center space-y-4">
            <ShieldCheck className="w-10 h-10 text-amber-400 mx-auto animate-pulse" />
            <h3 className="text-lg font-black text-white">¿Sigues ahí?</h3>
            <button onClick={() => setShowInactivityWarning(false)} className={`w-full bg-gradient-to-r ${temaActual.gradient} text-slate-950 font-black py-3 rounded-2xl`}>
              Mantener Sesión Activa
            </button>
          </div>
        </div>
      )}

      <HelpModal isOpen={showHelpModal} onClose={() => setShowHelpModal(false)} />

      {/* HEADER GLASSMORPHISM */}
      <header className="sticky top-0 z-40 border-b border-lime-300/10 bg-[#05080b]/85 px-4 py-3 backdrop-blur-2xl sm:px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <button type="button" onClick={() => setCurrentView('perfil')} className="group flex min-w-0 items-center gap-3.5 text-left" title="Ver mi perfil" aria-label="Abrir mi perfil">
            <div className={`w-11 h-11 bg-gradient-to-br from-white/10 to-white/5 ring-1 ${temaActual.ring} rounded-2xl flex items-center justify-center text-2xl shadow-inner group-hover:scale-105 transition-all`}>
              <ProfileAvatar value={profile?.avatar} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-black text-base text-white tracking-tight group-hover:text-lime-300 transition-colors">CC Athletics</h1>
                <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${temaActual.badge}`}>
                  {profile?.rol || 'USER'}
                </span>
                <span className="hidden sm:inline text-[9px] text-slate-500 font-bold tracking-wider">{APP_VERSION}</span>
              </div>
              <p className="text-xs font-medium text-slate-400 flex items-center gap-1.5 mt-0.5">
                <span className={`w-2 h-2 rounded-full bg-gradient-to-r ${temaActual.gradient} animate-pulse`} />
                {profile?.nombre || session.user.email}
              </p>
            </div>
          </button>

          <div className="flex shrink-0 items-center gap-2">
            <button
              onClick={() => setShowHelpModal(true)}
              className="rounded-2xl bg-slate-900/80 p-2.5 text-slate-300 ring-1 ring-white/10 hover:text-white"
              title="Guía de uso"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentView(currentView === 'perfil' ? 'app' : 'perfil')}
              className={`px-3.5 py-2.5 rounded-2xl text-xs font-black flex items-center gap-2 ring-1 transition-all ${
                currentView === 'perfil'
                  ? `bg-gradient-to-r ${temaActual.gradient} text-slate-950 ring-white/50 shadow-lg shadow-lime-500/10`
                  : 'bg-slate-900/80 text-slate-200 ring-white/10 hover:ring-lime-300/25'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">Mi Perfil</span>
            </button>
            <button onClick={handleLogout} className="rounded-2xl bg-slate-900/80 p-2.5 text-slate-400 ring-1 ring-white/10 hover:text-rose-400" title="Cerrar Sesión" aria-label="Cerrar sesión">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 pt-5 sm:px-6 sm:pt-7">
        {currentView === 'perfil' ? (
          <UserProfileSettings session={session} profile={profile} onUpdate={() => fetchProfile(session.user.id)} onBack={() => setCurrentView('app')} notify={notify} />
        ) : profile?.rol === 'coach' ? (
          <CoachDashboard session={session} profile={profile} notify={notify} />
        ) : (
          <StudentDashboard session={session} profile={profile} notify={notify} />
        )}
      </main>
    </div>
  );
}

// ----------------------------------------------------
// PERFIL Y SELECTOR DE TEMAS
// ----------------------------------------------------
function UserProfileSettings({ session, profile, onUpdate, onBack, notify }) {
  const [nombre, setNombre] = useState(profile?.nombre || '');
  const [telefono, setTelefono] = useState(profile?.telefono || '');
  const [emailInput, setEmailInput] = useState(profile?.email || session.user.email || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [objetivo, setObjetivo] = useState(profile?.objetivo || '');
  const [lesiones, setLesiones] = useState(profile?.lesiones || '');
  const [edad, setEdad] = useState(profile?.edad || '');
  const [avatar, setAvatar] = useState(profile?.avatar || '💪');
  const [temaColor, setTemaColor] = useState(profile?.tema_color || 'emerald');
  const [nuevaClave, setNuevaClave] = useState('');
  const [errorCambioClave, setErrorCambioClave] = useState('');
  const [guardandoClave, setGuardandoClave] = useState(false);
  const [topeKgPerfil, setTopeKgPerfil] = useState(0);
  const [subiendoFoto, setSubiendoFoto] = useState(false);

  const temaActual = TEMAS[temaColor] || TEMAS.emerald;
  const avataresDisponibles = ['💪', '🔥', '⚡', '🏋️‍♂️', '🥊', '🏆', '🚀', '🎯', '👑', '🧊', '🦾', '🦁'];

  useEffect(() => {
    supabase.from('historial_cargas').select('peso_kg').eq('alumno_id', session.user.id).eq('origen', 'alumno').then(({ data }) => {
      if (data && data.length > 0) {
        const max = Math.max(...data.map(d => Number(d.peso_kg) || 0));
        setTopeKgPerfil(max);
      }
    });
  }, [session.user.id]);

  const guardarPerfil = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from('profiles').update({
      nombre,
      telefono,
      email: emailInput,
      bio: bio.trim() || null,
      objetivo: objetivo.trim() || null,
      lesiones: lesiones.trim() || null,
      edad: edad ? parseInt(edad, 10) : null,
      avatar,
      tema_color: temaColor
    }).eq('id', session.user.id);

    if (error) appAlert(error.message);
    else { notify('¡Ficha y preferencias actualizadas!'); onUpdate(); }
  };

  const cargarFotoPerfil = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setSubiendoFoto(true);
    try {
      setAvatar(await subirFotoPerfil(file, session.user.id));
      notify('Foto cargada. Guarda los cambios del perfil para aplicarla.');
    } catch (error) {
      appAlert(error.message);
    } finally {
      setSubiendoFoto(false);
    }
  };

  const cambiarPassword = async (e) => {
    e.preventDefault();
    if (guardandoClave) return;
    setErrorCambioClave('');
    setGuardandoClave(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: nuevaClave });
      if (error) throw error;
      notify('¡Contraseña modificada!');
      setNuevaClave('');
    } catch (error) {
      setErrorCambioClave(error?.message || 'No se pudo actualizar la contraseña. Inténtalo nuevamente.');
    } finally {
      setGuardandoClave(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-12">
      <button onClick={onBack} className="min-h-11 px-4 py-2.5 bg-[#121820]/90 ring-1 ring-white/[0.08] rounded-2xl text-xs font-bold flex items-center gap-2 text-slate-200 hover:bg-[#19212c] hover:ring-white/20 transition-all">
        <ArrowLeft className={`w-4 h-4 ${temaActual.textPrimary}`} /> Volver al Panel
      </button>

      <div className={`bg-[#121820]/90 backdrop-blur-xl ring-1 ${temaActual.ring} border-t border-white/[0.12] rounded-3xl p-6 flex flex-col sm:flex-row items-center justify-between gap-5 shadow-2xl shadow-black/35`}>
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
          <div className="w-20 h-20 bg-[#080c10] shadow-inner ring-2 ring-white/15 rounded-3xl flex items-center justify-center text-4xl shrink-0">
            <ProfileAvatar value={avatar} />
          </div>
          <div className="min-w-0">
            <h2 className="text-xl font-black text-white truncate">{nombre}</h2>
            <p className={`text-xs ${temaActual.textPrimary} font-semibold mt-1`}>{emailInput || session.user.email}</p>
          </div>
        </div>

        <div className="bg-[#080c10] shadow-inner ring-1 ring-white/[0.08] rounded-2xl px-5 py-3 text-center shrink-0">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-center gap-1"><Trophy className="w-3.5 h-3.5 text-amber-400" /> Tope de Fuerza</p>
          <p className={`text-2xl font-black tabular-nums ${temaActual.textPrimary} mt-0.5`}>{topeKgPerfil} kg</p>
        </div>
      </div>

      <div className="bg-[#121820]/85 backdrop-blur-xl ring-1 ring-white/[0.08] border-t border-white/[0.10] rounded-3xl p-6 space-y-4 shadow-xl">
        <h3 className="font-black text-base flex items-center gap-2 text-white"><Palette className="w-5 h-5 text-cyan-400" /> Personalización Visual de la App</h3>
        <p className="text-xs text-slate-400">Elige la paleta de colores para darle identidad propia a tu portal.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {TEMAS_DISPONIBLES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTemaColor(t.id)}
              className={`p-3.5 rounded-2xl ring-1 text-left flex items-center justify-between transition-all ${temaColor === t.id ? 'bg-[#19212c] ring-white/30 shadow-md border-t border-white/15' : 'bg-[#080c10]/80 ring-white/[0.07] text-slate-400 hover:bg-[#161e28] hover:text-white'}`}
            >
              <div className="flex items-center gap-3">
                <span className="w-5 h-5 rounded-full shrink-0 shadow-sm" style={{ backgroundColor: t.primary }} />
                <span className="text-xs font-bold text-white">{t.nombre}</span>
              </div>
              {temaColor === t.id && <Check className="w-4 h-4 text-white" />}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-[#121820]/85 backdrop-blur-xl ring-1 ring-white/[0.08] border-t border-white/[0.10] rounded-3xl p-6 space-y-5 shadow-xl">
        <h3 className="font-black text-base flex items-center gap-2 text-white"><User className={`w-5 h-5 ${temaActual.textPrimary}`} /> Datos Personales y Ficha Deportiva</h3>
        <form onSubmit={guardarPerfil} className="space-y-4">
          <div className="grid grid-cols-6 sm:grid-cols-12 gap-2">
            {avataresDisponibles.map((em) => (
              <button key={em} type="button" onClick={() => setAvatar(em)} className={`aspect-square rounded-2xl text-xl flex items-center justify-center ring-1 transition-all active:scale-95 ${avatar === em ? 'bg-[#19212c] ring-white/40 scale-105 shadow-md' : 'bg-[#080c10] ring-white/[0.07] hover:bg-[#161e28]'}`}>
                {em}
              </button>
            ))}
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-cyan-500/10 px-4 py-2.5 text-xs font-bold text-cyan-300 ring-1 ring-cyan-500/30 hover:bg-cyan-500/20">
            <Upload className="h-4 w-4" />
            {subiendoFoto ? 'Subiendo foto...' : 'Cargar foto de perfil'}
            <input type="file" accept="image/jpeg,image/png,image/webp" disabled={subiendoFoto} onChange={cargarFotoPerfil} className="hidden" />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Nombre Completo</label>
              <input type="text" required value={nombre} onChange={(e) => setNombre(e.target.value)} className="w-full bg-[#080c10] shadow-inner ring-1 ring-white/[0.08] rounded-2xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-emerald-500" />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Edad</label>
              <input type="number" min="10" max="100" value={edad} onChange={(e) => setEdad(e.target.value)} placeholder="Ej. 35" className="w-full bg-[#080c10] shadow-inner ring-1 ring-white/[0.08] rounded-2xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-emerald-500" />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">WhatsApp</label>
              <input type="tel" value={telefono} onChange={(e) => setTelefono(e.target.value)} placeholder="+56 9..." className="w-full bg-[#080c10] shadow-inner ring-1 ring-white/[0.08] rounded-2xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-emerald-500" />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Correo Electrónico</label>
              <input type="email" required value={emailInput} onChange={(e) => setEmailInput(e.target.value)} className="w-full bg-[#080c10] shadow-inner ring-1 ring-white/[0.08] rounded-2xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-emerald-500" />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Objetivo Principal</label>
            <input type="text" value={objetivo} onChange={(e) => setObjetivo(e.target.value)} placeholder="Ej. Hipertrofia, Fuerza máxima" className="w-full bg-[#080c10] shadow-inner ring-1 ring-white/[0.08] rounded-2xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-emerald-500" />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Lesiones o Restricciones Médicas (Opcional)</label>
            <input type="text" value={lesiones} onChange={(e) => setLesiones(e.target.value)} placeholder="Ej. Molestia leve en hombro derecho" className="w-full bg-[#080c10] shadow-inner ring-1 ring-white/[0.08] rounded-2xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-emerald-500" />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Biografía y Antecedentes Deportivos</label>
            <textarea rows="3" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Cuéntale a Carlos sobre tu experiencia previa..." className="w-full bg-[#080c10] shadow-inner ring-1 ring-white/[0.08] rounded-2xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-emerald-500" />
          </div>

          <button type="submit" className={`w-full bg-gradient-to-r ${temaActual.gradient} text-slate-950 font-black py-3.5 rounded-2xl active:scale-[0.98] transition-all shadow-lg`}>Guardar Ficha y Preferencias</button>
        </form>
      </div>

      <div className="bg-[#121820]/85 backdrop-blur-xl ring-1 ring-white/[0.08] border-t border-white/[0.10] rounded-3xl p-6 space-y-4">
        <h3 className="font-bold text-base text-white flex items-center gap-2"><KeyRound className="w-5 h-5 text-rose-400" /> Seguridad • Cambiar contraseña</h3>
        <form onSubmit={cambiarPassword} className="flex flex-col sm:flex-row gap-3">
          <label htmlFor="profile-new-password" className="sr-only">Nueva contraseña</label>
          <input
            id="profile-new-password"
            name="new-password"
            type="password"
            autoComplete="new-password"
            minLength={6}
            required
            disabled={guardandoClave}
            value={nuevaClave}
            onChange={(e) => {
              setNuevaClave(e.target.value);
              if (errorCambioClave) setErrorCambioClave('');
            }}
            placeholder="Nueva clave (mín. 6 caracteres)"
            aria-describedby={errorCambioClave ? 'profile-password-error' : undefined}
            className="flex-1 min-w-0 bg-slate-950 ring-1 ring-white/15 focus:ring-2 focus:ring-cyan-400/60 rounded-2xl px-4 py-3.5 text-base !text-white caret-white placeholder:text-slate-400 focus:outline-none [color-scheme:dark] disabled:opacity-60"
            style={{ WebkitTextFillColor: '#f8fafc' }}
          />
          <button
            type="submit"
            disabled={guardandoClave}
            className="w-full sm:w-auto min-h-12 px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-2xl text-sm active:scale-95 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {guardandoClave ? 'Actualizando…' : 'Actualizar contraseña'}
          </button>
        </form>
        {errorCambioClave && (
          <p id="profile-password-error" role="alert" className="text-sm text-rose-300 bg-rose-500/10 ring-1 ring-rose-500/20 rounded-xl px-3.5 py-3">
            {errorCambioClave}
          </p>
        )}
      </div>
    </div>
  );
}

// ----------------------------------------------------
// DIRECTORIO DE ALUMNOS
// ----------------------------------------------------
function CoachAlumnosView({ alumnos = [], tema, onBack, onUpdated }) {
  const [busqueda, setBusqueda] = useState('');
  const [alumnoSeleccionadoDetalle, setAlumnoSeleccionadoDetalle] = useState(null);
  const [subiendoFoto, setSubiendoFoto] = useState(false);

  const cargarFotoAlumno = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !alumnoSeleccionadoDetalle) return;
    setSubiendoFoto(true);
    try {
      const avatarUrl = await subirFotoPerfil(file, alumnoSeleccionadoDetalle.id);
      const { error } = await supabase.rpc('coach_update_student_avatar', {
        p_student_id: alumnoSeleccionadoDetalle.id,
        p_avatar_url: avatarUrl
      });
      if (error) throw new Error(`No se pudo actualizar la ficha del alumno: ${error.message}`);
      setAlumnoSeleccionadoDetalle((previous) => ({ ...previous, avatar: avatarUrl }));
      onUpdated?.();
    } catch (error) {
      appAlert(error.message);
    } finally {
      setSubiendoFoto(false);
    }
  };

  const alumnosFiltrados = alumnos.filter(a =>
    a.nombre?.toLowerCase().includes(busqueda.toLowerCase()) ||
    a.email?.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button onClick={onBack} className="px-4 py-2.5 bg-slate-900 ring-1 ring-white/10 rounded-2xl text-xs font-bold flex items-center gap-2 text-slate-200 hover:ring-white/30">
          <ArrowLeft className={`w-4 h-4 ${tema.textPrimary}`} /> Volver al Panel
        </button>
        <div className="relative flex-1 max-w-xs">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar alumno..."
            className="w-full bg-slate-950 ring-1 ring-white/10 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:ring-emerald-500"
          />
        </div>
      </div>

      {alumnoSeleccionadoDetalle ? (
        <div className="bg-slate-900/75 backdrop-blur-2xl ring-1 ring-white/20 rounded-3xl p-6 sm:p-7 space-y-6 shadow-2xl animate-fadeIn">
          <div className="flex items-center justify-between border-b border-white/10 pb-5">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <span className="w-16 h-16 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 ring-1 ring-white/20 flex items-center justify-center text-3xl overflow-hidden">
                <ProfileAvatar value={alumnoSeleccionadoDetalle.avatar} />
              </span>
              <div>
                <h2 className="text-xl font-black text-white tracking-tight">{alumnoSeleccionadoDetalle.nombre}</h2>
                <p className={`text-xs ${tema.textPrimary} font-semibold`}>{alumnoSeleccionadoDetalle.email}</p>
                <label className="inline-flex mt-2 cursor-pointer items-center gap-1.5 text-[11px] font-bold text-cyan-300 hover:text-cyan-200">
                  <Upload className="h-3.5 w-3.5" />
                  {subiendoFoto ? 'Subiendo...' : 'Cambiar foto'}
                  <input type="file" accept="image/jpeg,image/png,image/webp" disabled={subiendoFoto} onChange={cargarFotoAlumno} className="hidden" />
                </label>
              </div>
            </div>
            <button onClick={() => setAlumnoSeleccionadoDetalle(null)} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl text-xs transition-all">Cerrar Ficha</button>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-4">
            <div className="bg-slate-950/90 ring-1 ring-white/5 rounded-2xl p-4">
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Edad</p>
              <p className="text-lg font-black text-white mt-1">{alumnoSeleccionadoDetalle.edad ? `${alumnoSeleccionadoDetalle.edad} años` : 'No registrada'}</p>
            </div>
            <div className="bg-slate-950/90 ring-1 ring-white/5 rounded-2xl p-4">
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">WhatsApp Directo</p>
              <p className="text-lg font-black text-cyan-400 mt-1">{alumnoSeleccionadoDetalle.telefono || 'Sin registro'}</p>
            </div>
            <div className="bg-slate-950/90 ring-1 ring-white/5 rounded-2xl p-4">
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 flex items-center gap-1"><Target className="w-3 h-3 text-amber-400" /> Objetivo</p>
              <p className="text-sm font-black text-amber-300 mt-1">{alumnoSeleccionadoDetalle.objetivo || 'Sin definir'}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-rose-950/20 ring-1 ring-rose-500/30 rounded-2xl p-5 space-y-2">
              <h4 className="text-xs font-black uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                <HeartPulse className="w-4 h-4" /> Alertas Médicas / Lesiones
              </h4>
              <p className="text-xs text-slate-200 leading-relaxed">{alumnoSeleccionadoDetalle.lesiones || 'Sin lesiones ni restricciones reportadas.'}</p>
            </div>
            <div className="bg-slate-950/90 ring-1 ring-white/5 rounded-2xl p-5 space-y-2">
              <h4 className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <Info className="w-4 h-4" /> Biografía y Antecedentes
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">{alumnoSeleccionadoDetalle.bio || 'El alumno aún no ha completado su biografía deportiva.'}</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-[#121820]/85 backdrop-blur-xl ring-1 ring-white/[0.08] border-t border-white/[0.10] rounded-3xl p-5 sm:p-6 space-y-4">
          <h3 className="text-lg font-black text-white flex items-center gap-2">
            <Users className={`w-5 h-5 ${tema.textPrimary}`} /> Directorio de Alumnos ({alumnos.length})
          </h3>

          {alumnosFiltrados.length === 0 ? (
            <div className="text-center py-14 bg-slate-950/50 rounded-2xl ring-1 ring-white/5">
              <Inbox className="w-10 h-10 text-slate-600 mx-auto" />
              <p className="text-sm font-bold text-slate-300 mt-2">No se encontraron alumnos</p>
            </div>
          ) : (
            <div className="grid gap-3.5 sm:grid-cols-2">
              {alumnosFiltrados.map((al) => (
                <div
                  key={al.id}
                  onClick={() => setAlumnoSeleccionadoDetalle(al)}
                  className="bg-[#090d12]/90 ring-1 ring-white/[0.07] hover:ring-white/30 rounded-2xl p-4 flex items-center gap-4 cursor-pointer transition-all group"
                >
                  <div className="w-12 h-12 bg-white/5 ring-1 ring-white/10 rounded-2xl flex items-center justify-center text-2xl shrink-0 overflow-hidden group-hover:scale-105 transition-transform">
                    <ProfileAvatar value={al.avatar} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-black text-white text-sm truncate group-hover:text-slate-200 transition-colors">{al.nombre}</p>
                      {al.lesiones && <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" title="Tiene observaciones médicas" />}
                    </div>
                    <p className="text-xs text-slate-400 truncate">{al.email || 'Sin correo'}</p>
                    <p className={`text-[11px] ${tema.textPrimary} font-semibold truncate mt-1`}>🎯 {al.objetivo || 'Ver ficha completa'}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-white transition-colors" />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------
// IMPORTACIÓN DE PLANES Y AGENDA
// ----------------------------------------------------
function CoachCargaExcelView({ session, alumnos = [], tema, notify, onBack, onImported }) {
  const [archivo, setArchivo] = useState(null);
  const [cargando, setCargando] = useState(false);

  const handleFileUpload = async (e) => {
    e.preventDefault();
    if (!archivo) return appAlert('Selecciona un archivo Excel o CSV primero.');
    setCargando(true);

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const data = new Uint8Array(evt.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
        const counts = { entrenamientos: 0, clases: 0 };
        const errors = [];
        const getCell = (row, ...headers) => {
          const normalized = new Map(Object.entries(row).map(([key, value]) => [
            key.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[\s_-]/g, ''),
            value
          ]));
          for (const header of headers) {
            const value = normalized.get(header.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[\s_-]/g, ''));
            if (value !== undefined && value !== '') return value;
          }
          return '';
        };
        const parseTime = (value) => {
          if (typeof value === 'number' && value >= 0 && value < 1) {
            const totalMinutes = Math.round(value * 24 * 60);
            return `${String(Math.floor(totalMinutes / 60)).padStart(2, '0')}:${String(totalMinutes % 60).padStart(2, '0')}`;
          }
          const match = String(value).trim().match(/^([01]?\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?$/);
          return match ? `${match[1].padStart(2, '0')}:${match[2]}` : '';
        };

        for (const row of rows) {
          const emailAlumno = String(getCell(row, 'Email', 'Correo')).trim();
          const alumnoEncontrado = alumnos.find(a => a.email?.toLowerCase() === emailAlumno?.toLowerCase());
          const ejercicioFila = String(getCell(row, 'Ejercicio')).trim();
          const fecha = parseExcelDate(getCell(row, 'Fecha'));
          const horaInicio = parseTime(getCell(row, 'HoraInicio', 'Hora de inicio'));
          const horaFin = parseTime(getCell(row, 'HoraFin', 'Hora de fin'));
          const tipo = String(getCell(row, 'Tipo')).trim().toLowerCase();

          if (!emailAlumno || !alumnoEncontrado) {
            errors.push(`No se encontró el alumno por correo: ${emailAlumno || '(vacío)'}`);
            continue;
          }

          try {
            if (ejercicioFila && tipo !== 'clase') {
              const reps = parseRepetitionRange(
                getCell(row, 'RepsMin', 'RepeticionesMin', 'Reps'),
                getCell(row, 'RepsMax', 'RepeticionesMax')
              );
              const seriesRow = Number.parseInt(getCell(row, 'Series'), 10) || 4;
              const pesoRaw = getCell(row, 'Peso', 'PesoObjetivo');
              const peso = pesoRaw === '' ? null : Number.parseFloat(pesoRaw);
              const rpeRow = Number.parseInt(getCell(row, 'RPE'), 10) || 8;
              if (!fecha || !Number.isInteger(seriesRow) || seriesRow < 1 ||
                !Number.isInteger(reps.min) || reps.min < 1 || reps.max < reps.min ||
                (peso !== null && (!Number.isFinite(peso) || peso < 0)) ||
                !Number.isInteger(rpeRow) || rpeRow < 1 || rpeRow > 10) {
                throw new Error(`Datos inválidos en entrenamiento: ${ejercicioFila}`);
              }
              const { error } = await supabase.from('entrenamientos_asignados').insert([{
                coach_id: session.user.id,
                alumno_id: alumnoEncontrado.id,
                ejercicio: ejercicioFila,
                series: seriesRow,
                repeticiones: reps.min,
                repeticiones_min: reps.min,
                repeticiones_max: reps.max,
                peso_objetivo_kg: peso,
                rpe_objetivo: rpeRow,
                notas_tecnicas: getCell(row, 'Notas', 'NotasTecnicas') || null,
                fecha
              }]);
              if (error) throw new Error(error.message);
              counts.entrenamientos++;
              continue;
            }

            if (fecha && horaInicio && horaFin) {
              const hoy = fechaLocalString();
              const ahora = new Date();
              const minutosActuales = ahora.getHours() * 60 + ahora.getMinutes();
              const minutosInicio = Number(horaInicio.slice(0, 2)) * 60 + Number(horaInicio.slice(3, 5));
              if (fecha < hoy || (fecha === hoy && minutosInicio <= minutosActuales) || horaFin <= horaInicio) {
                throw new Error('La fecha y hora deben ser futuras y el término debe ser posterior al inicio.');
              }
              const { data: bloquesFecha, error: errorBloques } = await supabase
                .from('disponibilidad')
                .select('id, fecha, hora_inicio, hora_fin, cupos_max')
                .eq('fecha', fecha);
              if (errorBloques) throw new Error(errorBloques.message);
              const inicioImportado = Number(horaInicio.slice(0, 2)) * 60 + Number(horaInicio.slice(3, 5));
              const finImportado = Number(horaFin.slice(0, 2)) * 60 + Number(horaFin.slice(3, 5));
              const bloqueQueSeCruza = (bloquesFecha || []).find((item) => {
                const inicioExistente = Number(item.hora_inicio?.slice(0, 2)) * 60 + Number(item.hora_inicio?.slice(3, 5));
                const finExistente = Number(item.hora_fin?.slice(0, 2)) * 60 + Number(item.hora_fin?.slice(3, 5));
                return inicioImportado < finExistente && finImportado > inicioExistente;
              });
              let bloque = (bloquesFecha || []).find((item) =>
                item.hora_inicio?.slice(0, 5) === horaInicio && item.hora_fin?.slice(0, 5) === horaFin
              );
              let bloqueCreado = false;
              if (bloqueQueSeCruza && bloqueQueSeCruza.id !== bloque?.id) {
                throw new Error(`El horario se cruza con otro bloque disponible el ${fecha} (${bloqueQueSeCruza.hora_inicio?.slice(0, 5)}–${bloqueQueSeCruza.hora_fin?.slice(0, 5)}).`);
              }
              if (!bloque) {
                const { data, error } = await supabase.from('disponibilidad').insert([{
                  fecha,
                  hora_inicio: horaInicio,
                  hora_fin: horaFin,
                  ubicacion: getCell(row, 'Ubicacion', 'Lugar') || 'Gimnasio Edificio',
                  modalidad: getCell(row, 'Modalidad') || 'Presencial',
                  cupos_max: 1,
                  activo: true
                }]).select('id, hora_fin, cupos_max').single();
                if (error || !data) throw new Error(error?.message || 'No se pudo crear el bloque de agenda.');
                bloque = data;
                bloqueCreado = true;
              }
              const limpiarBloqueNuevo = async () => {
                if (!bloqueCreado) return '';
                const { error } = await supabase.from('disponibilidad').delete().eq('id', bloque.id);
                return error ? ` No se pudo limpiar el bloque creado: ${error.message}` : '';
              };

              const bloquesDelDia = [...(bloquesFecha || []), ...(bloqueCreado ? [bloque] : [])];
              const idsBloquesDia = bloquesDelDia.map((item) => item.id);
              const [reservasResponse, externasResponse] = await Promise.all([
                supabase.from('reservas').select('id, alumno_id, disponibilidad_id').in('disponibilidad_id', idsBloquesDia),
                supabase.from('reservas_externas').select('id, disponibilidad_id').in('disponibilidad_id', idsBloquesDia)
              ]);
              if (reservasResponse.error) throw new Error(reservasResponse.error.message + await limpiarBloqueNuevo());
              if (externasResponse.error) throw new Error(externasResponse.error.message + await limpiarBloqueNuevo());
              const bloquesPorId = new Map(bloquesDelDia.map((item) => [item.id, item]));
              const reservaAlumnoEnConflicto = (reservasResponse.data || []).find((reserva) => {
                if (reserva.alumno_id !== alumnoEncontrado.id) return false;
                const bloqueReservado = bloquesPorId.get(reserva.disponibilidad_id);
                if (!bloqueReservado) return false;
                const inicioExistente = Number(bloqueReservado.hora_inicio?.slice(0, 2)) * 60 + Number(bloqueReservado.hora_inicio?.slice(3, 5));
                const finExistente = Number(bloqueReservado.hora_fin?.slice(0, 2)) * 60 + Number(bloqueReservado.hora_fin?.slice(3, 5));
                return inicioImportado < finExistente && finImportado > inicioExistente;
              });
              if (reservaAlumnoEnConflicto) {
                throw new Error(`El alumno ya tiene una clase que se cruza el ${fecha} a las ${horaInicio}.` + await limpiarBloqueNuevo());
              }
              const cantidadReservas = (reservasResponse.data || []).filter((reserva) => reserva.disponibilidad_id === bloque.id).length +
                (externasResponse.data || []).filter((reserva) => reserva.disponibilidad_id === bloque.id).length;
              if (cantidadReservas >= (Number(bloque.cupos_max) || 1)) {
                throw new Error(`No quedan cupos el ${fecha} a las ${horaInicio}.` + await limpiarBloqueNuevo());
              }
              const { error } = await supabase.from('reservas').insert([{
                disponibilidad_id: bloque.id,
                alumno_id: alumnoEncontrado.id
              }]);
              if (error) {
                throw new Error(error.message + await limpiarBloqueNuevo());
              }
              counts.clases++;
              continue;
            }

            throw new Error(`Fila sin Ejercicio o sin Fecha/HoraInicio/HoraFin para ${alumnoEncontrado.nombre}.`);
          } catch (error) {
            errors.push(`${alumnoEncontrado.nombre}: ${error.message}`);
          }
        }

        const total = counts.entrenamientos + counts.clases;
        if (total > 0) {
          notify(`Importación completada: ${counts.entrenamientos} entrenamientos y ${counts.clases} clases.`);
          onImported?.();
          setArchivo(null);
        }
        if (errors.length > 0) {
          appAlert(`Se importaron ${total} registros. ${errors.length} fila(s) requieren revisión:\n\n${errors.slice(0, 8).join('\n')}${errors.length > 8 ? '\n…' : ''}`);
        } else if (total === 0) {
          appAlert('El archivo no contenía filas válidas para importar.');
        }
      } catch (err) {
        appAlert('Error procesando el archivo: ' + (err?.message || String(err)));
      } finally {
        setCargando(false);
      }
    };
    reader.onerror = () => {
      appAlert('No se pudo leer el archivo seleccionado.');
      setCargando(false);
    };
    reader.readAsArrayBuffer(archivo);
  };

  return (
    <div className="space-y-6">
      <button onClick={onBack} className="px-4 py-2.5 bg-slate-900 ring-1 ring-white/10 rounded-2xl text-xs font-bold flex items-center gap-2 text-slate-200">
        <ArrowLeft className={`w-4 h-4 ${tema.textPrimary}`} /> Volver al Panel
      </button>

      <div className="bg-slate-900/70 backdrop-blur-xl ring-1 ring-white/10 rounded-3xl p-6 space-y-5 max-w-xl mx-auto shadow-2xl">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-cyan-500/15 ring-1 ring-cyan-500/30 rounded-2xl text-cyan-400"><Upload className="w-6 h-6" /></div>
          <div>
            <h3 className="text-lg font-black text-white">Importar clases y entrenamientos</h3>
            <p className="text-xs text-slate-400">Excel/CSV: entrenamientos con Email, Ejercicio, Series, RepsMin, RepsMax, Peso, RPE, Fecha, Notas; clases con Email, Fecha, HoraInicio, HoraFin, Ubicacion, Modalidad.</p>
          </div>
        </div>

        <form onSubmit={handleFileUpload} className="space-y-4">
          <div className="border-2 border-dashed border-white/15 hover:border-cyan-500/50 transition-colors rounded-2xl p-8 text-center bg-slate-950/60">
            <input
              type="file"
              accept=".xlsx, .xls, .csv"
              onChange={(e) => setArchivo(e.target.files[0])}
              className="w-full text-xs text-slate-400 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-black file:bg-emerald-500 file:text-slate-950 hover:file:bg-emerald-400 cursor-pointer"
            />
            {archivo && <p className="text-xs font-bold text-emerald-400 mt-4">📄 {archivo.name}</p>}
          </div>

          <p className="text-xs text-amber-300 bg-amber-500/10 ring-1 ring-amber-500/20 rounded-xl p-3">
            Para adaptar la importación de PDF libre, adjunta un ejemplo representativo; el formato de las tablas y datos puede variar entre documentos.
          </p>
          <button
            type="submit"
            disabled={cargando || !archivo}
            className={`w-full bg-gradient-to-r ${tema.gradient} text-slate-950 font-black py-3.5 rounded-2xl active:scale-[0.98] transition-all disabled:opacity-50 shadow-lg`}
          >
            {cargando ? 'Procesando archivo...' : 'Importar datos'}
          </button>
        </form>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// DASHBOARD DEL COACH
// ----------------------------------------------------
function CoachDashboard({ session, profile, notify }) {
  const [activeTab, setActiveTab] = useState('agenda');
  const [subView, setSubView] = useState(null);
  const [disponibilidad, setDisponibilidad] = useState([]);
  const [reservas, setReservas] = useState([]);
  const [cargandoCoach, setCargandoCoach] = useState(true);
  const [alumnos, setAlumnos] = useState([]);
  const [historialAlumno, setHistorialAlumno] = useState([]);
  const [entrenamientosAlumno, setEntrenamientosAlumno] = useState([]);
  const [resenasAlumno, setResenasAlumno] = useState([]);
  const [comunicados, setComunicados] = useState([]);

  const temaActual = TEMAS[profile?.tema_color] || TEMAS.emerald;
  const agendaSectionRef = useRef(null);
  const agendaScrollPendingRef = useRef(false);
  const horariosSectionRef = useRef(null);
  const horariosScrollPendingRef = useRef(false);

  const irAAgenda = () => {
    if (activeTab === 'agenda') {
      agendaSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    agendaScrollPendingRef.current = true;
    setActiveTab('agenda');
  };

  const irAHorarios = () => {
    if (activeTab === 'horarios') {
      horariosSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    horariosScrollPendingRef.current = true;
    setActiveTab('horarios');
  };

  useEffect(() => {
    if (activeTab !== 'agenda' || !agendaScrollPendingRef.current) return;
    agendaScrollPendingRef.current = false;
    agendaSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [activeTab]);

  useEffect(() => {
    if (activeTab !== 'horarios' || !horariosScrollPendingRef.current) return;
    horariosScrollPendingRef.current = false;
    horariosSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [activeTab]);

  const [filtroAgenda, setFiltroAgenda] = useState('proximas');
  const [filtroFeedbackAgenda, setFiltroFeedbackAgenda] = useState('todas');
  const [agendaVista, setAgendaVista] = useState('semana');
  const [semanaAgenda, setSemanaAgenda] = useState(() => new Date());
  const [filtroAgendaAlumno, setFiltroAgendaAlumno] = useState('todos');
  const [filtroAgendaTexto, setFiltroAgendaTexto] = useState('');
  const [resenasReservasIds, setResenasReservasIds] = useState(null);
  const [alumnosConPlanIds, setAlumnosConPlanIds] = useState(null);
  const [errorResenasAgenda, setErrorResenasAgenda] = useState(false);
  const [errorPlanesAgenda, setErrorPlanesAgenda] = useState(false);
  const [fechaActual, setFechaActual] = useState(() => new Date());
  const [recInicioFecha, setRecInicioFecha] = useState('');
  const [recFinFecha, setRecFinFecha] = useState('');
  const [recDias, setRecDias] = useState([1, 3, 5]);
  const [recHoraDesde, setRecHoraDesde] = useState('08:00');
  const [recHoraHasta, setRecHoraHasta] = useState('11:00');
  const [recDuracionMin, setRecDuracionMin] = useState(60);
  const [recUbicacion, setRecUbicacion] = useState('Gimnasio Edificio');
  const [recModalidad, setRecModalidad] = useState('Presencial');
  const [recCuposMax, setRecCuposMax] = useState(1);
  const [publicandoHorarios, setPublicandoHorarios] = useState(false);

  const [dirModo, setDirModo] = useState('unica');
  const [dirAlumnoId, setDirAlumnoId] = useState('');
  const [dirAlumnoIds, setDirAlumnoIds] = useState([]);
  const [dirAlumnoBusqueda, setDirAlumnoBusqueda] = useState('');
  const [dirNombreExterno, setDirNombreExterno] = useState('');
  const [dirEmailExterno, setDirEmailExterno] = useState('');
  const [dirTelefonoExterno, setDirTelefonoExterno] = useState('');
  const [dirFecha, setDirFecha] = useState('');
  const [dirHoraInicio, setDirHoraInicio] = useState('09:00');
  const [dirHoraFin, setDirHoraFin] = useState('10:00');
  const [dirFechas, setDirFechas] = useState([]);
  const [dirFechaInicio, setDirFechaInicio] = useState('');
  const [dirFechaFin, setDirFechaFin] = useState('');
  const [dirDias, setDirDias] = useState([1, 3, 5]);
  const [dirSemanasMes, setDirSemanasMes] = useState([1, 2, 3, 4, 5, 6]);
  const [dirModalidad, setDirModalidad] = useState('Presencial');
  const [dirUbicacion, setDirUbicacion] = useState('Gimnasio Edificio');
  const fechasSemanalesPreview = useMemo(
    () => generarFechasSemanales(dirFechaInicio, dirFechaFin, dirDias),
    [dirFechaInicio, dirFechaFin, dirDias]
  );

  const [masivoTipo, setMasivoTipo] = useState('rango');
  const [masivoDesde, setMasivoDesde] = useState('');
  const [masivoHasta, setMasivoHasta] = useState('');
  const [masivoDiaSemana, setMasivoDiaSemana] = useState(6);

  const [alumnoSeleccionado, setAlumnoSeleccionado] = useState('');
  const [ejercicio, setEjercicio] = useState('');
  const [series, setSeries] = useState(4);
  const [repeticionesMin, setRepeticionesMin] = useState(10);
  const [repeticionesMax, setRepeticionesMax] = useState(10);
  const [pesoKg, setPesoKg] = useState('');
  const [rpe, setRpe] = useState(8);
  const [fechaEntrenamiento, setFechaEntrenamiento] = useState(fechaLocalString());
  const [notasTecnicas, setNotasTecnicas] = useState('');
  const [planEditandoId, setPlanEditandoId] = useState(null);
  const [modoRutinaMultiple, setModoRutinaMultiple] = useState(false);
  const [ejerciciosPendientes, setEjerciciosPendientes] = useState([]);
  const [guardandoRutina, setGuardandoRutina] = useState(false);

  const [destinatarioNota, setDestinatarioNota] = useState('global');
  const [tituloNota, setTituloNota] = useState('');
  const [contenidoNota, setContenidoNota] = useState('');

  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [reservaACancelar, setReservaACancelar] = useState(null);
  const [reservaStandby, setReservaStandby] = useState(null);
  const [reservaReprogramar, setReservaReprogramar] = useState(null);
  const [bloqueEditando, setBloqueEditando] = useState(null);
  const bloquesFuturos = useMemo(() => disponibilidad.filter((bloque) => {
    const inicio = fechaHoraClase(bloque.fecha, bloque.hora_inicio);
    return inicio !== null && inicio > fechaActual;
  }), [disponibilidad, fechaActual]);

  useEffect(() => {
    const interval = setInterval(() => setFechaActual(new Date()), 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchCoachData = useCallback(async () => {
    const { data: disp } = await supabase.from('disponibilidad').select('*').order('fecha', { ascending: true }).order('hora_inicio', { ascending: true });
    if (disp) setDisponibilidad(disp);

    const [reservasResponse, externasResponse, resenasResponse, planesResponse] = await Promise.all([
      supabase.from('reservas').select('*, disponibilidad(*), profiles(nombre, telefono, email, avatar)').order('created_at', { ascending: false }),
      supabase.from('reservas_externas').select('*, disponibilidad(*)').order('created_at', { ascending: false }),
      supabase.from('resenas_clases').select('reserva_id'),
      supabase.from('entrenamientos_asignados').select('alumno_id').eq('coach_id', session.user.id)
    ]);
    if (reservasResponse.error) appAlert('No se pudieron cargar las clases agendadas: ' + reservasResponse.error.message);
    if (externasResponse.error) {
      appAlert('No se pudieron cargar los clientes externos. Aplica la migración local de agenda externa: ' + externasResponse.error.message);
    }
    if (resenasResponse.error) {
      setResenasReservasIds(null);
      setErrorResenasAgenda(true);
      appAlert('No se pudieron consultar las valoraciones de clases: ' + resenasResponse.error.message);
    } else {
      setResenasReservasIds((resenasResponse.data || []).map((resena) => resena.reserva_id));
      setErrorResenasAgenda(false);
    }
    if (planesResponse.error) {
      setAlumnosConPlanIds(null);
      setErrorPlanesAgenda(true);
      appAlert('No se pudieron consultar los entrenamientos asignados: ' + planesResponse.error.message);
    } else {
      setAlumnosConPlanIds([...new Set((planesResponse.data || []).map((plan) => plan.alumno_id))]);
      setErrorPlanesAgenda(false);
    }
    const externas = (externasResponse.data || []).map((reserva) => ({
      ...reserva,
      tipo_reserva: 'externa',
      estado: 'confirmada',
      profiles: {
        nombre: reserva.nombre,
        telefono: reserva.telefono,
        email: reserva.email,
        avatar: reserva.alumno_id ? reserva.profiles?.avatar : null
      }
    }));
    setReservas([...(reservasResponse.data || []), ...externas]);

    const { data: alum } = await supabase.from('profiles').select('*').eq('rol', 'alumno').order('nombre', { ascending: true });
    if (alum) setAlumnos(alum);

    const { data: coms } = await supabase.from('comunicados').select('*, profiles(nombre)').order('created_at', { ascending: false });
    if (coms) setComunicados(coms);
    setCargandoCoach(false);

  }, [session.user.id]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) fetchCoachData();
    });
    return () => { active = false; };
  }, [fetchCoachData]);

  const obtenerAsistentesBloques = async (bloqueIds) => {
    if (bloqueIds.length === 0) return [];
    const [reservasResponse, externasResponse] = await Promise.all([
      supabase.from('reservas').select('id, disponibilidad_id, profiles(nombre, email)').in('disponibilidad_id', bloqueIds),
      supabase.from('reservas_externas').select('id, disponibilidad_id, nombre, email').in('disponibilidad_id', bloqueIds)
    ]);
    if (reservasResponse.error) throw new Error('No se pudieron consultar los alumnos: ' + reservasResponse.error.message);
    if (externasResponse.error) throw new Error('No se pudieron consultar los clientes externos. Aplica la migración local: ' + externasResponse.error.message);
    return [
      ...(reservasResponse.data || []).map((reserva) => ({
        ...reserva,
        tipo_reserva: 'registrada',
        nombre: reserva.profiles?.nombre || 'Alumno',
        email: reserva.profiles?.email
      })),
      ...(externasResponse.data || []).map((reserva) => ({ ...reserva, tipo_reserva: 'externa' }))
    ];
  };

  const enviarAvisoAgenda = async ({ asistentes, fecha, horaInicio, horaFin, ubicacion, modalidad, asunto, mensaje, esAlerta = false }) => {
    const horario = `<p>📅 <b>Fecha:</b> ${escapeHtml(formatFechaBonita(fecha))}<br/>🕒 <b>Horario:</b> ${escapeHtml(horaInicio)} - ${escapeHtml(horaFin)}<br/>📍 <b>Ubicación:</b> ${escapeHtml(ubicacion)}<br/>💻 <b>Modalidad:</b> ${escapeHtml(modalidad)}</p>`;
    const destinatarios = asistentes.map((asistente) => asistente.email);
    destinatarios.push(profile?.email || session.user.email);
    return notificarAgenda(destinatarios, {
      subject: asunto,
      titulo: mensaje,
      cuerpoHtml: `${horario}<p>${escapeHtml(mensaje)}</p>`,
      esAlerta
    });
  };

  const fetchHistorialAlumno = async (alumnoId) => {
    const [resultadosResponse, entrenamientosResponse, resenasResponse] = await Promise.all([
      supabase.from('historial_cargas').select('*').eq('alumno_id', alumnoId).eq('origen', 'alumno').order('fecha', { ascending: false }),
      supabase.from('entrenamientos_asignados').select('*').eq('alumno_id', alumnoId).eq('coach_id', session.user.id).order('fecha', { ascending: false }),
      supabase.from('resenas_clases').select('reserva_id, alumno_id, estrellas, comentario').eq('alumno_id', alumnoId)
    ]);
    if (resultadosResponse.error) appAlert('No se pudieron cargar los resultados del atleta: ' + resultadosResponse.error.message);
    else setHistorialAlumno(resultadosResponse.data || []);
    if (entrenamientosResponse.error) appAlert('No se pudieron cargar los entrenamientos asignados. Revisa que la migración de base de datos esté aplicada: ' + entrenamientosResponse.error.message);
    else setEntrenamientosAlumno(entrenamientosResponse.data || []);
    if (resenasResponse.error) {
      appAlert('No se pudieron cargar las valoraciones del atleta. Revisa las políticas de lectura de resenas_clases: ' + resenasResponse.error.message);
      setResenasAlumno([]);
    } else {
      const resenas = resenasResponse.data || [];
      const reservaIds = [...new Set(resenas.map((resena) => resena.reserva_id).filter(Boolean))];
      if (reservaIds.length === 0) {
        setResenasAlumno([]);
      } else {
        const { data: reservasResena, error: errorReservasResena } = await supabase
          .from('reservas')
          .select('id, disponibilidad(fecha, hora_inicio)')
          .in('id', reservaIds);
        if (errorReservasResena) {
          appAlert('No se pudieron cargar las fechas de las valoraciones: ' + errorReservasResena.message);
          setResenasAlumno(resenas);
        } else {
          const reservasPorId = new Map((reservasResena || []).map((reserva) => [reserva.id, reserva]));
          setResenasAlumno(resenas.map((resena) => ({
            ...resena,
            reserva: reservasPorId.get(resena.reserva_id) || null
          })));
        }
      }
    }
  };

  const limpiarFormularioEntrenamiento = () => {
    setPlanEditandoId(null);
    setModoRutinaMultiple(false);
    setEjerciciosPendientes([]);
    setEjercicio('');
    setSeries(4);
    setRepeticionesMin(10);
    setRepeticionesMax(10);
    setPesoKg('');
    setRpe(8);
    setFechaEntrenamiento(fechaLocalString());
    setNotasTecnicas('');
  };

  const iniciarEdicionEntrenamiento = (plan) => {
    if (historialAlumno.some((registro) => registro.entrenamiento_asignado_id === plan.id)) {
      return appAlert('No se puede editar un entrenamiento que ya tiene un resultado registrado.');
    }
    setModoRutinaMultiple(false);
    setEjerciciosPendientes([]);
    setPlanEditandoId(plan.id);
    setEjercicio(plan.ejercicio);
    setSeries(String(plan.series));
    setRepeticionesMin(String(plan.repeticiones_min || plan.repeticiones));
    setRepeticionesMax(String(plan.repeticiones_max || plan.repeticiones));
    setPesoKg(plan.peso_objetivo_kg == null ? '' : String(plan.peso_objetivo_kg));
    setRpe(String(plan.rpe_objetivo || 8));
    setFechaEntrenamiento(plan.fecha);
    setNotasTecnicas(plan.notas_tecnicas || '');
  };

  const eliminarEntrenamientoAsignado = async (plan) => {
    if (historialAlumno.some((registro) => registro.entrenamiento_asignado_id === plan.id)) {
      return appAlert('No se puede eliminar un entrenamiento que ya tiene un resultado registrado.');
    }
    if (!confirm(`¿Eliminar el entrenamiento "${plan.ejercicio}" asignado a este alumno?`)) return;

    const { data, error } = await supabase
      .from('entrenamientos_asignados')
      .delete()
      .eq('id', plan.id)
      .eq('coach_id', session.user.id)
      .eq('alumno_id', alumnoSeleccionado)
      .select('id')
      .maybeSingle();

    if (error) {
      appAlert('No se pudo eliminar el entrenamiento: ' + error.message);
      return;
    }
    if (!data) {
      appAlert('No se encontró el entrenamiento o no tienes permiso para eliminarlo.');
      return;
    }

    if (planEditandoId === plan.id) limpiarFormularioEntrenamiento();
    notify('Entrenamiento eliminado');
    await fetchHistorialAlumno(alumnoSeleccionado);
  };

  const toggleDiaRecurrente = (diaNum) => {
    setRecDias((prev) => prev.includes(diaNum) ? prev.filter((d) => d !== diaNum) : [...prev, diaNum]);
  };

  const toggleDiaAsignacion = (diaNum) => {
    setDirDias((prev) => prev.includes(diaNum) ? prev.filter((d) => d !== diaNum) : [...prev, diaNum]);
  };

  const toggleSemanaMesAsignacion = (semanaNum) => {
    setDirSemanasMes((prev) => prev.includes(semanaNum)
      ? prev.filter((semana) => semana !== semanaNum)
      : [...prev, semanaNum].sort((a, b) => a - b));
  };

  const toggleAlumnoAsignacion = (alumnoId) => {
    setDirAlumnoIds((prev) => prev.includes(alumnoId)
      ? prev.filter((id) => id !== alumnoId)
      : [...prev, alumnoId]);
  };

  const obtenerMinutosHora = (hora) => {
    const [horas, minutos] = hora.split(':').map(Number);
    return horas * 60 + minutos;
  };

  const formatearMinutosHora = (minutos) =>
    `${String(Math.floor(minutos / 60)).padStart(2, '0')}:${String(minutos % 60).padStart(2, '0')}`;

  const agregarFechaAsignacion = () => {
    if (!dirFecha || !dirHoraInicio || !dirHoraFin) {
      return appAlert('Selecciona la fecha y el horario antes de agregar la clase.');
    }
    if (dirFecha < fechaLocalString()) {
      return appAlert('No puedes agregar clases en fechas pasadas.');
    }
    if (dirHoraFin <= dirHoraInicio) {
      return appAlert('La hora de término debe ser posterior a la hora de inicio.');
    }
    if (dirFechas.some((s) => s.fecha === dirFecha && s.hora_inicio === dirHoraInicio)) {
      return appAlert('Esa fecha y hora ya está en la lista.');
    }
    setDirFechas((prev) => [...prev, { fecha: dirFecha, hora_inicio: dirHoraInicio, hora_fin: dirHoraFin }]
      .sort((a, b) => `${a.fecha}T${a.hora_inicio}`.localeCompare(`${b.fecha}T${b.hora_inicio}`)));
    setDirFecha('');
  };

  const agregarRangoFechasAsignacion = () => {
    if (!dirFechaInicio || !dirFechaFin || dirDias.length === 0 || dirSemanasMes.length === 0 || !dirHoraInicio || !dirHoraFin) {
      return appAlert('Selecciona un período, al menos una semana, un día y un horario.');
    }
    if (dirFechaInicio < fechaLocalString()) {
      return appAlert('No puedes agregar clases en fechas pasadas.');
    }
    if (dirFechaFin < dirFechaInicio) {
      return appAlert('La fecha de término debe ser posterior a la fecha de inicio.');
    }
    if (dirHoraFin <= dirHoraInicio) {
      return appAlert('La hora de término debe ser posterior a la hora de inicio.');
    }

    const nuevasFechas = [];
    const cursor = new Date(`${dirFechaInicio}T12:00:00`);
    const limite = new Date(`${dirFechaFin}T12:00:00`);
    while (cursor <= limite) {
      const primerDiaMes = new Date(cursor.getFullYear(), cursor.getMonth(), 1).getDay();
      const desplazamientoMes = (primerDiaMes + 6) % 7;
      const semanaDelMes = Math.ceil((cursor.getDate() + desplazamientoMes) / 7);
      if (dirDias.includes(cursor.getDay()) && dirSemanasMes.includes(semanaDelMes)) {
        nuevasFechas.push({
          fecha: fechaLocalString(cursor),
          hora_inicio: dirHoraInicio,
          hora_fin: dirHoraFin
        });
      }
      cursor.setDate(cursor.getDate() + 1);
    }
    if (nuevasFechas.length === 0) {
      return appAlert('No hay fechas del período que coincidan con los días seleccionados.');
    }

    const conflicto = nuevasFechas.find((nueva) =>
      dirFechas.some((existente) =>
        existente.fecha === nueva.fecha &&
        existente.hora_inicio === nueva.hora_inicio &&
        existente.hora_fin !== nueva.hora_fin
      )
    );
    if (conflicto) {
      return appAlert(`Ya agregaste el ${conflicto.fecha} a las ${conflicto.hora_inicio} con otra hora de término.`);
    }

    const existentes = new Set(dirFechas.map((sesion) => `${sesion.fecha}_${sesion.hora_inicio}`));
    const fechasNuevas = nuevasFechas.filter((sesion) =>
      !existentes.has(`${sesion.fecha}_${sesion.hora_inicio}`)
    );
    if (fechasNuevas.length === 0) {
      return notify('Todas las fechas de ese período ya estaban agregadas.');
    }
    setDirFechas((prev) => [...prev, ...fechasNuevas]
      .sort((a, b) => `${a.fecha}T${a.hora_inicio}`.localeCompare(`${b.fecha}T${b.hora_inicio}`)));
    notify(`Se agregaron ${fechasNuevas.length} ${fechasNuevas.length === 1 ? 'fecha' : 'fechas'} del período.`);
  };

  const generarBloquesRecurrentes = async (e) => {
    e.preventDefault();
    if (publicandoHorarios) return;
    if (!recInicioFecha || !recFinFecha) return appAlert('Selecciona las fechas de inicio y término.');
    if (recDias.length === 0) return appAlert('Selecciona al menos un día de la semana.');

    const hoyStr = fechaLocalString();
    if (recInicioFecha < hoyStr) {
      appAlert('⚠️ No puedes publicar horarios en fechas pasadas.');
      return;
    }
    if (recFinFecha < recInicioFecha) {
      appAlert('La fecha de término debe ser posterior a la fecha de inicio.');
      return;
    }

    const [hStart, mStart] = recHoraDesde.split(':').map(Number);
    const [hEnd, mEnd] = recHoraHasta.split(':').map(Number);
    const minDesde = hStart * 60 + mStart;
    const minHasta = hEnd * 60 + mEnd;
    const dur = Number(recDuracionMin);
    const cupos = Number(recCuposMax);
    if (minHasta <= minDesde || !Number.isInteger(dur) || dur <= 0 ||
      !Number.isInteger(cupos) || cupos < 1 || cupos > 50) {
      appAlert('Revisa el rango horario y la duración de las clases.');
      return;
    }

    setPublicandoHorarios(true);
    try {
      const { data: existentes, error: errorExistentes } = await supabase
        .from('disponibilidad')
        .select('fecha, hora_inicio, hora_fin')
        .gte('fecha', recInicioFecha)
        .lte('fecha', recFinFecha);
      if (errorExistentes) return appAlert('No se pudo consultar la agenda existente: ' + errorExistentes.message);

      const nuevosBloques = [];
      let omitidosExistentes = 0;
      let omitidosPorCruce = 0;
      let omitidosPorHoraPasada = 0;
      const ahora = new Date();
      const minutosActuales = ahora.getHours() * 60 + ahora.getMinutes();
      let cursor = new Date(`${recInicioFecha}T12:00:00`);
      const limite = new Date(`${recFinFecha}T12:00:00`);

      while (cursor <= limite) {
        if (recDias.includes(cursor.getDay())) {
          const fechaStr = fechaLocalString(cursor);
          for (let t = minDesde; t + dur <= minHasta; t += dur) {
            if (fechaStr === hoyStr && t <= minutosActuales) {
              omitidosPorHoraPasada++;
              continue;
            }

            const horaInicioStr = formatearMinutosHora(t);
            const horaFinStr = formatearMinutosHora(t + dur);
            const bloqueCruzado = (existentes || []).find((bloque) => {
              if (bloque.fecha !== fechaStr) return false;
              const inicioExistente = obtenerMinutosHora(bloque.hora_inicio?.slice(0, 5));
              const finExistente = obtenerMinutosHora(bloque.hora_fin?.slice(0, 5));
              return t < finExistente && t + dur > inicioExistente;
            });

            if (bloqueCruzado) {
              const mismoHorario = bloqueCruzado.hora_inicio?.slice(0, 5) === horaInicioStr &&
                bloqueCruzado.hora_fin?.slice(0, 5) === horaFinStr;
              if (mismoHorario) omitidosExistentes++;
              else omitidosPorCruce++;
              continue;
            }

            nuevosBloques.push({
              fecha: fechaStr,
              hora_inicio: horaInicioStr,
              hora_fin: horaFinStr,
              ubicacion: recUbicacion,
              modalidad: recModalidad,
              cupos_max: cupos
            });
          }
        }
        cursor.setDate(cursor.getDate() + 1);
      }

      if (nuevosBloques.length === 0) {
        const detalles = [
          omitidosExistentes ? `${omitidosExistentes} ya existían` : '',
          omitidosPorCruce ? `${omitidosPorCruce} se cruzaban con otros horarios` : '',
          omitidosPorHoraPasada ? `${omitidosPorHoraPasada} ya habían comenzado` : ''
        ].filter(Boolean);
        return appAlert(detalles.length
          ? `No se publicaron horarios. ${detalles.join('; ')}.`
          : 'No se generaron horarios. Revisa los días seleccionados, el período y el rango horario.');
      }

      const { error } = await supabase.from('disponibilidad').insert(nuevosBloques);
      if (error) return appAlert('No se pudieron publicar los horarios: ' + error.message);
      const omitidos = omitidosExistentes + omitidosPorCruce + omitidosPorHoraPasada;
      notify(`Se publicaron ${nuevosBloques.length} horarios.${omitidos ? ` Se omitieron ${omitidos} por duplicidad, cruces o porque ya habían comenzado.` : ''}`);
      fetchCoachData();
    } catch (error) {
      appAlert('No se pudieron publicar los horarios: ' + (error instanceof Error ? error.message : 'Error inesperado.'));
    } finally {
      setPublicandoHorarios(false);
    }
  };

  const asignarClaseDirectaCoach = async (e) => {
    e.preventDefault();
    const esClienteExterno = dirAlumnoId === '__externo__';
    const emailExterno = dirEmailExterno.trim().toLowerCase();
    const nombreExterno = dirNombreExterno.trim();
    const alumnosSeleccionados = dirAlumnoIds
      .map((alumnoId) => alumnos.find((alumno) => alumno.id === alumnoId))
      .filter(Boolean);
    if (esClienteExterno && (!nombreExterno || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailExterno))) {
      return appAlert('Para agendar a un cliente sin cuenta, indica su nombre y un correo válido.');
    }
    if (!esClienteExterno && alumnosSeleccionados.length === 0) {
      return appAlert('Selecciona al menos un alumno.');
    }
    if (esClienteExterno && alumnos.some((alumno) => alumno.email?.toLowerCase() === emailExterno)) {
      return appAlert('Ese correo ya tiene una cuenta. Selecciona al alumno registrado en la lista.');
    }

    let sesiones = [];
    if (dirModo === 'semanal') {
      if (!dirFechaInicio || !dirFechaFin || dirDias.length === 0 || !dirHoraInicio || !dirHoraFin) {
        return appAlert('Completa las fechas, días y horario de la repetición semanal.');
      }
      if (dirFechaFin < dirFechaInicio) return appAlert('La fecha de término debe ser posterior a la fecha de inicio.');
      if (dirHoraFin <= dirHoraInicio) return appAlert('La hora de término debe ser posterior a la hora de inicio.');

      sesiones = generarFechasSemanales(dirFechaInicio, dirFechaFin, dirDias)
        .map((fecha) => ({ fecha, hora_inicio: dirHoraInicio, hora_fin: dirHoraFin }));
    } else if (dirModo === 'fechas') {
      sesiones = dirFechas;
    } else {
      if (!dirFecha || !dirHoraInicio || !dirHoraFin) {
        return appAlert('Completa la fecha y el horario para la asignación directa.');
      }
      sesiones = [{ fecha: dirFecha, hora_inicio: dirHoraInicio, hora_fin: dirHoraFin }];
    }

    if (sesiones.length === 0) return appAlert('No hay clases seleccionadas para agendar.');

    const hoyStr = fechaLocalString();
    if (sesiones.some((s) => s.fecha < hoyStr)) {
      return appAlert('⚠️ No puedes agendar clases en fechas pasadas.');
    }
    if (sesiones.some((s) => !s.fecha || !s.hora_inicio || !s.hora_fin || s.hora_fin <= s.hora_inicio)) {
      return appAlert('Revisa las fechas y horarios: cada clase debe terminar después de comenzar.');
    }
    const ahora = new Date();
    const minutosActuales = ahora.getHours() * 60 + ahora.getMinutes();
    if (sesiones.some((sesion) =>
      sesion.fecha === hoyStr && obtenerMinutosHora(sesion.hora_inicio) <= minutosActuales
    )) {
      return appAlert('No puedes agendar una clase que ya comenzó o cuya hora ya pasó.');
    }

    const sesionesUnicas = new Map();
    for (const sesion of sesiones) {
      const key = `${sesion.fecha}_${sesion.hora_inicio}`;
      const anterior = sesionesUnicas.get(key);
      if (anterior && anterior.hora_fin !== sesion.hora_fin) {
        return appAlert(`Hay horarios con distintas horas de término el ${sesion.fecha}.`);
      }
      sesionesUnicas.set(key, sesion);
    }
    sesiones = Array.from(sesionesUnicas.values()).sort((a, b) =>
      `${a.fecha}T${a.hora_inicio}`.localeCompare(`${b.fecha}T${b.hora_inicio}`)
    );

    const asignaciones = esClienteExterno
      ? [{ alumno: null, sesiones }]
      : alumnosSeleccionados.map((alumno, index) => ({
        alumno,
        sesiones: sesiones.map((sesion) => {
          const duracion = obtenerMinutosHora(sesion.hora_fin) - obtenerMinutosHora(sesion.hora_inicio);
          const inicio = obtenerMinutosHora(sesion.hora_inicio) + index * duracion;
          return {
            ...sesion,
            hora_inicio: formatearMinutosHora(inicio),
            hora_fin: formatearMinutosHora(inicio + duracion)
          };
        })
      }));

    const agendaCompleta = asignaciones.flatMap((asignacion) =>
      asignacion.sesiones.map((sesion) => ({
        ...sesion,
        nombreAlumno: asignacion.alumno?.nombre || nombreExterno
      }))
    ).sort((a, b) => `${a.fecha}T${a.hora_inicio}`.localeCompare(`${b.fecha}T${b.hora_inicio}`));
    let fechaEnRevision = '';
    let horaFinEnRevision = -1;
    let nombreUltimaClaseEnRevision = '';
    for (const sesion of agendaCompleta) {
      const horaInicioMinutos = obtenerMinutosHora(sesion.hora_inicio);
      const horaFinMinutos = obtenerMinutosHora(sesion.hora_fin);
      if (horaFinMinutos > 24 * 60) {
        return appAlert(`El horario del ${sesion.fecha} termina fuera del mismo día.`);
      }
      if (sesion.fecha !== fechaEnRevision) {
        fechaEnRevision = sesion.fecha;
        horaFinEnRevision = horaFinMinutos;
        nombreUltimaClaseEnRevision = sesion.nombreAlumno;
        continue;
      }
      if (horaInicioMinutos < horaFinEnRevision) {
        return appAlert(`Las citas de ${nombreUltimaClaseEnRevision} y ${sesion.nombreAlumno} se superponen el ${sesion.fecha}.`);
      }
      if (horaFinMinutos > horaFinEnRevision) {
        horaFinEnRevision = horaFinMinutos;
        nombreUltimaClaseEnRevision = sesion.nombreAlumno;
      }
    }

    const sesionesPorHorario = new Map();
    for (const asignacion of asignaciones) {
      for (const sesion of asignacion.sesiones) {
        const key = `${sesion.fecha}_${sesion.hora_inicio}`;
        if (sesionesPorHorario.has(key)) {
          return appAlert(`Hay más de una clase a la misma hora el ${sesion.fecha} a las ${sesion.hora_inicio}.`);
        }
        sesionesPorHorario.set(key, sesion);
      }
    }

    const sesionesAgendadas = [...sesionesPorHorario.values()];
    const fechas = [...new Set(sesionesAgendadas.map((sesion) => sesion.fecha))];
    const { data: bloquesExistentes, error: errorBloques } = await supabase
      .from('disponibilidad')
      .select('id, fecha, hora_inicio, hora_fin, cupos_max')
      .in('fecha', fechas);
    if (errorBloques) return appAlert('Error consultando la agenda: ' + errorBloques.message);

    const bloquesPorHorario = new Map();
    (bloquesExistentes || []).forEach((bloque) => {
      const key = `${bloque.fecha}_${bloque.hora_inicio?.slice(0, 5)}`;
      bloquesPorHorario.set(key, [...(bloquesPorHorario.get(key) || []), bloque]);
    });

    let reservasExistentes = [];
    let reservasExternasExistentes = [];
    if (bloquesExistentes?.length) {
      const availabilityIds = bloquesExistentes.map((b) => b.id);
      const [reservasResponse, externasResponse] = await Promise.all([
        supabase.from('reservas').select('id, disponibilidad_id, alumno_id').in('disponibilidad_id', availabilityIds),
        supabase.from('reservas_externas').select('id, disponibilidad_id, email').in('disponibilidad_id', availabilityIds)
      ]);
      if (reservasResponse.error) return appAlert('Error verificando los cupos: ' + reservasResponse.error.message);
      if (externasResponse.error) return appAlert('No se pudieron comprobar los clientes externos. Aplica la migración local: ' + externasResponse.error.message);
      reservasExistentes = reservasResponse.data || [];
      reservasExternasExistentes = externasResponse.data || [];
    }

    const reservaPorBloque = new Map();
    (reservasExistentes || []).forEach((reserva) => {
      reservaPorBloque.set(
        reserva.disponibilidad_id,
        [...(reservaPorBloque.get(reserva.disponibilidad_id) || []), reserva]
      );
    });
    const disponibilidadPorId = new Map((bloquesExistentes || []).map((bloque) => [bloque.id, bloque]));

    const bloqueElegidoPorHorario = new Map();
    for (const asignacion of asignaciones) {
      for (const sesion of asignacion.sesiones) {
        const key = `${sesion.fecha}_${sesion.hora_inicio}`;
        const bloques = bloquesPorHorario.get(key) || [];
        const inicioRequerido = obtenerMinutosHora(sesion.hora_inicio);
        const finRequerido = obtenerMinutosHora(sesion.hora_fin);
        const bloqueQueSeCruza = (bloquesExistentes || []).find((bloque) => {
          if (bloque.fecha !== sesion.fecha) return false;
          const inicioExistente = obtenerMinutosHora(bloque.hora_inicio?.slice(0, 5));
          const finExistente = obtenerMinutosHora(bloque.hora_fin?.slice(0, 5));
          return inicioExistente < finRequerido && finExistente > inicioRequerido &&
            (inicioExistente !== inicioRequerido || finExistente !== finRequerido);
        });
        if (bloqueQueSeCruza) {
          return appAlert(`El horario del ${sesion.fecha} a las ${sesion.hora_inicio} se cruza con otro bloque disponible (${bloqueQueSeCruza.hora_inicio?.slice(0, 5)}–${bloqueQueSeCruza.hora_fin?.slice(0, 5)}).`);
        }
        const seCruzaConUnaReserva = (reserva) => {
          const bloqueReservado = disponibilidadPorId.get(reserva.disponibilidad_id);
          if (!bloqueReservado || bloqueReservado.fecha !== sesion.fecha) return false;
          const inicioReservado = obtenerMinutosHora(bloqueReservado.hora_inicio?.slice(0, 5));
          const finReservado = obtenerMinutosHora(bloqueReservado.hora_fin?.slice(0, 5));
          return inicioReservado < finRequerido && finReservado > inicioRequerido;
        };
        const reservaEnConflicto = esClienteExterno
          ? reservasExternasExistentes.find((reserva) =>
            reserva.email?.toLowerCase() === emailExterno && seCruzaConUnaReserva(reserva)
          )
          : reservasExistentes.find((reserva) =>
            reserva.alumno_id === asignacion.alumno.id && seCruzaConUnaReserva(reserva)
          );
        if (reservaEnConflicto) {
          return appAlert(`${asignacion.alumno?.nombre || nombreExterno} ya tiene una clase que se cruza el ${sesion.fecha} a las ${sesion.hora_inicio}.`);
        }
        if (bloques.length === 0) continue;
        if (bloques.some((bloque) => bloque.hora_fin?.slice(0, 5) !== sesion.hora_fin)) {
          return appAlert(`Ya existe un horario con otra duración el ${sesion.fecha} a las ${sesion.hora_inicio}.`);
        }
        const bloqueDisponible = bloques.find((bloque) => {
          const reservasBloque = reservaPorBloque.get(bloque.id) || [];
          const reservasExternasBloque = reservasExternasExistentes.filter((reserva) => reserva.disponibilidad_id === bloque.id);
          return reservasBloque.length + reservasExternasBloque.length < (Number(bloque.cupos_max) || 1);
        });
        if (!bloqueDisponible) {
          return appAlert(`No quedan cupos el ${sesion.fecha} a las ${sesion.hora_inicio}.`);
        }
        bloqueElegidoPorHorario.set(key, bloqueDisponible);
      }
    }

    const bloquesNuevos = sesionesAgendadas.filter(
      (s) => !bloquesPorHorario.has(`${s.fecha}_${s.hora_inicio}`)
    );
    let bloquesCreados = [];
    if (bloquesNuevos.length > 0) {
      const { data, error } = await supabase.from('disponibilidad').insert(
        bloquesNuevos.map((s) => ({
          ...s,
          ubicacion: dirUbicacion,
          modalidad: dirModalidad,
          cupos_max: 1,
          activo: true
        }))
      ).select('id, fecha, hora_inicio');
      if (error || !data) return appAlert('Error creando los horarios: ' + (error?.message || 'No se recibieron los horarios creados.'));
      bloquesCreados = data;
    }

    const bloquesNuevosPorHorario = new Map(
      bloquesCreados.map((b) => [`${b.fecha}_${b.hora_inicio?.slice(0, 5)}`, b])
    );
    const idPorHorario = new Map();
    for (const sesion of sesionesAgendadas) {
      const key = `${sesion.fecha}_${sesion.hora_inicio}`;
      const bloque = bloqueElegidoPorHorario.get(key) || bloquesNuevosPorHorario.get(key);
      if (!bloque) {
        const bloquesCreadosIds = bloquesCreados.map((item) => item.id);
        const errorLimpieza = bloquesCreadosIds.length
          ? (await supabase.from('disponibilidad').delete().in('id', bloquesCreadosIds)).error
          : null;
        return appAlert(`No se pudo confirmar el horario del ${sesion.fecha} a las ${sesion.hora_inicio}.${errorLimpieza ? ` No se pudieron limpiar los bloques nuevos: ${errorLimpieza.message}` : ''}`);
      }
      idPorHorario.set(key, bloque.id);
    }
    const nuevasReservas = esClienteExterno ? [] : asignaciones.flatMap((asignacion) =>
      asignacion.sesiones.map((sesion) => ({
        disponibilidad_id: idPorHorario.get(`${sesion.fecha}_${sesion.hora_inicio}`),
        alumno_id: asignacion.alumno.id
      }))
    );
    const respuestaReserva = esClienteExterno
      ? await supabase.from('reservas_externas').insert(asignaciones[0].sesiones.map((sesion) => ({
          coach_id: session.user.id,
          disponibilidad_id: idPorHorario.get(`${sesion.fecha}_${sesion.hora_inicio}`),
          nombre: nombreExterno,
          email: emailExterno,
          telefono: dirTelefonoExterno.trim() || null,
          recordatorio_15m_enviado: false
        })))
      : await supabase.from('reservas').insert(nuevasReservas);
    if (respuestaReserva.error) {
      const bloquesCreadosIds = bloquesCreados.map((bloque) => bloque.id);
      const errorLimpieza = bloquesCreadosIds.length
        ? (await supabase.from('disponibilidad').delete().in('id', bloquesCreadosIds)).error
        : null;
      return appAlert(`Error asignando las clases: ${respuestaReserva.error.message}${errorLimpieza ? ` No se pudieron limpiar los bloques nuevos: ${errorLimpieza.message}` : ''}`);
    }

    const notificacionesAlumnos = await Promise.all(asignaciones.map((asignacion) => {
      const alumno = asignacion.alumno || {
        nombre: nombreExterno,
        email: emailExterno,
        telefono: dirTelefonoExterno
      };
      const sesionesTexto = asignacion.sesiones.length === 1
        ? 'una clase agendada'
        : `${asignacion.sesiones.length} clases agendadas`;
      const listaSesionesHtml = asignacion.sesiones.map((sesion) =>
        `<li><b>Fecha:</b> ${escapeHtml(formatFechaBonita(sesion.fecha))}<br/><b>Horario:</b> ${escapeHtml(sesion.hora_inicio)} - ${escapeHtml(sesion.hora_fin)}</li>`
      ).join('');
      return notificarAgenda([alumno.email], {
        subject: 'Clases programadas por tu coach • CC Athletics',
        titulo: `¡Hola ${escapeHtml((alumno.nombre || 'Alumno').split(' ')[0])}, tienes ${sesionesTexto}!`,
        cuerpoHtml: `
          <p>El coach te ha programado ${asignacion.sesiones.length === 1 ? 'una clase' : 'estas clases'}:</p>
          <ul>${listaSesionesHtml}</ul>
          <p>💻 <b>Modalidad:</b> ${escapeHtml(dirModalidad)}<br/>
          📍 <b>Ubicación:</b> ${escapeHtml(dirUbicacion)}</p>
        `
      });
    }));

    const listaAgendaCoachHtml = asignaciones.flatMap((asignacion) =>
      asignacion.sesiones.map((sesion) =>
        `<li><b>${escapeHtml(asignacion.alumno?.nombre || nombreExterno)}:</b> ${escapeHtml(formatFechaBonita(sesion.fecha))}, ${escapeHtml(sesion.hora_inicio)} - ${escapeHtml(sesion.hora_fin)}</li>`
      )
    ).join('');
    const listaAlumnosCoachHtml = asignaciones.map((asignacion) => {
      const alumno = asignacion.alumno || {
        nombre: nombreExterno,
        email: emailExterno,
        telefono: dirTelefonoExterno
      };
      return `<li><b>${escapeHtml(alumno.nombre)}</b>${alumno.email ? `<br/>✉️ ${escapeHtml(alumno.email)}` : ''}${alumno.telefono ? `<br/>📞 ${escapeHtml(alumno.telefono)}` : ''}</li>`;
    }).join('');
    const cantidadClases = asignaciones.reduce((total, asignacion) => total + asignacion.sesiones.length, 0);
    const emailCoachNoEnviados = await notificarAgenda([profile?.email || session.user.email], {
      subject: 'Nuevas clases programadas • CC Athletics',
      titulo: `¡Hola ${escapeHtml(profile?.nombre?.split(' ')[0] || 'Coach')}! Agendaste ${cantidadClases} ${cantidadClases === 1 ? 'clase' : 'clases'}.`,
      cuerpoHtml: `
          <p><b>Alumnos:</b></p>
          <ul>${listaAlumnosCoachHtml}</ul>
          <p><b>Resumen de las clases programadas:</b></p>
          <ul>${listaAgendaCoachHtml}</ul>
          <p>💻 <b>Modalidad:</b> ${escapeHtml(dirModalidad)}<br/>
          📍 <b>Ubicación:</b> ${escapeHtml(dirUbicacion)}</p>
        `
    });
    const emailsNoEnviados = [...notificacionesAlumnos.flat(), ...emailCoachNoEnviados];

    if (emailsNoEnviados.length) {
      appAlert(`Las clases quedaron agendadas, pero no se pudo enviar correo a: ${emailsNoEnviados.join(', ')}`);
    } else {
      notify(`✅ ¡${cantidadClases} ${cantidadClases === 1 ? 'clase agendada' : 'clases agendadas'} para ${esClienteExterno ? nombreExterno : `${asignaciones.length} ${asignaciones.length === 1 ? 'alumno' : 'alumnos'}`}!`);
    }
    setDirAlumnoId('');
    setDirAlumnoIds([]);
    setDirAlumnoBusqueda('');
    setDirNombreExterno('');
    setDirEmailExterno('');
    setDirTelefonoExterno('');
    setDirFecha('');
    setDirFechas([]);
    setDirFechaInicio('');
    setDirFechaFin('');
    fetchCoachData();
  };

  const guardarEdicionBloque = async (bloque, cambios) => {
    if (!cambios.fecha || cambios.fecha < fechaLocalString() || !cambios.hora_inicio ||
      !cambios.hora_fin || cambios.hora_fin <= cambios.hora_inicio ||
      !Number.isInteger(cambios.cupos_max) || cambios.cupos_max < 1 || cambios.cupos_max > 50 ||
      !cambios.ubicacion.trim()) {
      return appAlert('Revisa la fecha, el horario, la ubicación y la cantidad de cupos.');
    }

    if (cambios.fecha === fechaLocalString() && cambios.hora_inicio <= new Date().toTimeString().slice(0, 5)) {
      return appAlert('La hora de inicio debe ser posterior a la hora actual.');
    }

    const { data: bloquesMismoDia, error: errorConflicto } = await supabase
      .from('disponibilidad')
      .select('id, hora_inicio, hora_fin')
      .eq('fecha', cambios.fecha)
      .neq('id', bloque.id);
    if (errorConflicto) return appAlert('No se pudo validar el horario: ' + errorConflicto.message);
    const inicioCambio = obtenerMinutosHora(cambios.hora_inicio);
    const finCambio = obtenerMinutosHora(cambios.hora_fin);
    const conflicto = (bloquesMismoDia || []).find((otroBloque) => {
      const inicioOtro = obtenerMinutosHora(otroBloque.hora_inicio?.slice(0, 5));
      const finOtro = obtenerMinutosHora(otroBloque.hora_fin?.slice(0, 5));
      return inicioCambio < finOtro && finCambio > inicioOtro;
    });
    if (conflicto) {
      return appAlert(`El horario se cruza con otro bloque (${conflicto.hora_inicio?.slice(0, 5)}–${conflicto.hora_fin?.slice(0, 5)}).`);
    }

    let asistentes;
    try {
      asistentes = await obtenerAsistentesBloques([bloque.id]);
    } catch (error) {
      return appAlert(error.message);
    }
    if (asistentes.length > cambios.cupos_max) {
      return appAlert(`No puedes reducir los cupos por debajo de las ${asistentes.length} reservas existentes.`);
    }

    const { data, error } = await supabase.from('disponibilidad').update({
      fecha: cambios.fecha,
      hora_inicio: cambios.hora_inicio,
      hora_fin: cambios.hora_fin,
      ubicacion: cambios.ubicacion.trim(),
      modalidad: cambios.modalidad,
      cupos_max: cambios.cupos_max
    }).eq('id', bloque.id).select('id').maybeSingle();
    if (error) return appAlert('No se pudo actualizar el bloque: ' + error.message);
    if (!data) return appAlert('El bloque ya no existe o no tienes permiso para modificarlo.');

    const cambioDeHorario = cambios.fecha !== bloque.fecha ||
      cambios.hora_inicio !== bloque.hora_inicio?.slice(0, 5);
    if (cambioDeHorario) {
      const [resetReservas, resetExternas] = await Promise.all([
        supabase.from('reservas').update({ recordatorio_15m_enviado: false }).eq('disponibilidad_id', bloque.id),
        supabase.from('reservas_externas').update({ recordatorio_15m_enviado: false }).eq('disponibilidad_id', bloque.id)
      ]);
      if (resetReservas.error || resetExternas.error) {
        appAlert('El bloque se actualizó, pero no se pudo reiniciar el recordatorio: ' + (resetReservas.error?.message || resetExternas.error.message));
      }
    }

    if (asistentes.length > 0) {
      const emailsNoEnviados = await enviarAvisoAgenda({
        asistentes,
        fecha: cambios.fecha,
        horaInicio: cambios.hora_inicio,
        horaFin: cambios.hora_fin,
        ubicacion: cambios.ubicacion,
        modalidad: cambios.modalidad,
        asunto: 'Tu clase fue modificada • CC Athletics',
        mensaje: 'El coach modificó los detalles de tu clase.'
      });
      if (emailsNoEnviados.length) {
        appAlert(`El horario se actualizó, pero no se pudo enviar correo a: ${emailsNoEnviados.join(', ')}`);
      }
    }

    setBloqueEditando(null);
    notify('Bloque actualizado');
    await fetchCoachData();
  };

  const eliminarBloquesConAviso = async (bloqueIds) => {
    let asistentes;
    try {
      asistentes = await obtenerAsistentesBloques(bloqueIds);
    } catch (error) {
      appAlert(error.message);
      return false;
    }

    const [deleteReservas, deleteExternas] = await Promise.all([
      supabase.from('reservas').delete().in('disponibilidad_id', bloqueIds),
      supabase.from('reservas_externas').delete().in('disponibilidad_id', bloqueIds)
    ]);
    if (deleteReservas.error || deleteExternas.error) {
      appAlert('No se pudieron eliminar todas las reservas: ' + (deleteReservas.error?.message || deleteExternas.error.message));
      return false;
    }

    const { error } = await supabase.from('disponibilidad').delete().in('id', bloqueIds);
    if (error) {
      appAlert('Las reservas se eliminaron, pero no se pudo borrar el bloque: ' + error.message);
      return false;
    }
    if (asistentes.length === 0) return true;

    const bloquesPorId = new Map(disponibilidad.map((bloque) => [bloque.id, bloque]));
    const sesionesPorEmail = new Map();
    asistentes.forEach((asistente) => {
      if (!asistente.email) return;
      const lista = sesionesPorEmail.get(asistente.email) || [];
      lista.push({ asistente, bloque: bloquesPorId.get(asistente.disponibilidad_id) });
      sesionesPorEmail.set(asistente.email, lista);
    });

    const erroresCorreo = [];
    for (const [email, sesiones] of sesionesPorEmail) {
      const listaHtml = sesiones.map(({ asistente, bloque }) => (
        `<li>${escapeHtml(asistente.nombre)} • ${escapeHtml(formatFechaBonita(bloque?.fecha))} • ${escapeHtml(bloque?.hora_inicio?.slice(0, 5) || '')}</li>`
      )).join('');
      const emailsNoEnviados = await notificarAgenda([email], {
        subject: 'Clase cancelada por tu coach • CC Athletics',
        titulo: 'Se eliminaron las clases indicadas a continuación',
        cuerpoHtml: `<ul>${listaHtml}</ul>`,
        esAlerta: true
      });
      erroresCorreo.push(...emailsNoEnviados);
    }

    const listaCoachHtml = asistentes.map((asistente) => {
      const bloque = bloquesPorId.get(asistente.disponibilidad_id);
      return `<li>${escapeHtml(asistente.nombre)} • ${escapeHtml(formatFechaBonita(bloque?.fecha))} • ${escapeHtml(bloque?.hora_inicio?.slice(0, 5) || '')}</li>`;
    }).join('');
    const emailsCoachNoEnviados = await notificarAgenda([profile?.email || session.user.email], {
      subject: 'Confirmación de clases eliminadas • CC Athletics',
      titulo: 'Se eliminaron las clases indicadas a continuación',
      cuerpoHtml: `<ul>${listaCoachHtml}</ul>`,
      esAlerta: true
    });
    erroresCorreo.push(...emailsCoachNoEnviados);

    if (erroresCorreo.length) {
      appAlert(`Los bloques se eliminaron, pero no se pudo notificar a: ${[...new Set(erroresCorreo)].join(', ')}`);
    }
    return true;
  };

  const cancelarHorariosMasivo = async (e) => {
    e.preventDefault();
    if (!masivoDesde || !masivoHasta) return;
    const idsABorrar = disponibilidad.filter((d) => {
      if (d.fecha < masivoDesde || d.fecha > masivoHasta) return false;
      if (masivoTipo === 'rango') return true;
      const [y, m, day] = d.fecha.split('-').map(Number);
      return new Date(y, m - 1, day).getDay() === parseInt(masivoDiaSemana, 10);
    }).map((d) => d.id);

    if (idsABorrar.length === 0) return appAlert('No hay bloques en ese criterio.');
    if (!confirm(`⚠️ Se eliminarán ${idsABorrar.length} bloques. ¿Confirmar?`)) return;
    if (await eliminarBloquesConAviso(idsABorrar)) {
      notify(`¡${idsABorrar.length} bloques eliminados!`);
      setMasivoDesde('');
      setMasivoHasta('');
      await fetchCoachData();
    }
  };

  const cancelarBloqueCoach = async (id) => {
    if (!confirm('¿Eliminar este bloque? Se avisará por correo a las personas con reserva.')) return;
    if (await eliminarBloquesConAviso([id])) {
      notify('Bloque eliminado');
      await fetchCoachData();
    }
  };

  const iniciarCancelacionReservaCoach = (r) => {
    if (esClaseEnCurso(r, new Date())) {
      appAlert('No se puede cancelar una clase mientras está en curso.');
      return;
    }
    setReservaACancelar(r);
    setCancelModalOpen(true);
  };

  const confirmarCancelacionReservaCoach = async (motivo, reposicion) => {
    if (!reservaACancelar) return;
    if (esClaseEnCurso(reservaACancelar, new Date())) {
      appAlert('No se puede cancelar una clase mientras está en curso.');
      setCancelModalOpen(false);
      setReservaACancelar(null);
      return;
    }

    const correoAlumno = reservaACancelar.profiles?.email;
    const fechaClase = reservaACancelar.disponibilidad?.fecha;
    const horaClase = reservaACancelar.disponibilidad?.hora_inicio?.slice(0, 5);
    const tablaReserva = reservaACancelar.tipo_reserva === 'externa' ? 'reservas_externas' : 'reservas';
    const { error } = await supabase.from(tablaReserva).delete().eq('id', reservaACancelar.id);
    if (error) {
      appAlert(error.message);
      return;
    }

    const motivoHtml = escapeHtml(motivo || 'No especificado');
    const reposicionHtml = escapeHtml(reposicion || 'El coach se comunicará contigo pronto para coordinar.');
    const emailsNoEnviados = await notificarAgenda(
      [correoAlumno, profile?.email || session.user.email],
      {
        subject: 'Clase cancelada por el coach • CC Athletics',
        titulo: 'Aviso de cancelación y reprogramación',
        cuerpoHtml: `
          <p>📅 <b>Fecha:</b> ${escapeHtml(formatFechaBonita(fechaClase))}<br/>
          🕒 <b>Horario:</b> ${escapeHtml(horaClase || '')}</p>
          <p><b>Motivo:</b> ${motivoHtml}</p>
          <p><b>Reposición / Reprogramación:</b> ${reposicionHtml}</p>
        `,
        esAlerta: true
      }
    );
    if (emailsNoEnviados.length) {
      appAlert(`La reserva se canceló, pero no se pudo enviar correo a: ${emailsNoEnviados.join(', ')}`);
    }

    setCancelModalOpen(false);
    setReservaACancelar(null);
    notify('Clase cancelada y atleta notificado');
    fetchCoachData();
  };

  const confirmarStandbyReservaCoach = async (motivo, mensaje) => {
    const r = reservaStandby;
    if (!r) return;
    const tabla = r.tipo_reserva === 'externa' ? 'reservas_externas' : 'reservas';
    const { data, error } = await supabase
      .from(tabla)
      .update({ standby: true, standby_motivo: motivo, standby_mensaje: mensaje, standby_desde: new Date().toISOString() })
      .eq('id', r.id)
      .select('id');
    if (error) {
      appAlert('No se pudo poner la clase en standby: ' + error.message + ' (¿ya ejecutaste el SQL de standby en Supabase?)');
      return;
    }
    if (!data || data.length === 0) {
      appAlert('No se pudo poner la clase en standby: no se encontró la reserva o no tienes permiso para actualizarla.');
      return;
    }

    const emailsNoEnviados = await notificarAgenda(
      [r.profiles?.email, profile?.email || session.user.email],
      {
        subject: 'Clase en standby • CC Athletics',
        titulo: 'Tu clase quedó en standby',
        cuerpoHtml: `
          <p>📅 <b>Clase original:</b> ${escapeHtml(formatFechaBonita(r.disponibilidad?.fecha))} a las ${escapeHtml(r.disponibilidad?.hora_inicio?.slice(0, 5) || '')}</p>
          <p><b>Motivo:</b> ${escapeHtml(motivo)}</p>
          <p><b>Mensaje del coach:</b> ${escapeHtml(mensaje)}</p>
          <p>Tu coach te confirmará la nueva fecha apenas la defina.</p>
        `,
        esAlerta: true
      }
    );
    if (emailsNoEnviados.length) {
      appAlert(`La clase quedó en standby, pero no se pudo enviar correo a: ${emailsNoEnviados.join(', ')}`);
    }
    setReservaStandby(null);
    notify('Clase en standby y alumno notificado');
    fetchCoachData();
  };

  const confirmarReprogramacionCoach = async ({ fecha, horaInicio, horaFin, nota }) => {
    const r = reservaReprogramar;
    if (!r) return;
    if (!fecha || fecha < fechaLocalString()) return appAlert('Elige una fecha de hoy en adelante.');
    if (!horaInicio || !horaFin || horaFin <= horaInicio) return appAlert('La hora de término debe ser posterior a la hora de inicio.');
    const nuevoInicio = fechaHoraClase(fecha, horaInicio);
    const nuevoFin = fechaHoraClase(fecha, horaFin);
    if (!nuevoInicio || !nuevoFin || nuevoInicio <= new Date()) return appAlert('La nueva clase debe comenzar en el futuro.');

    const clave = getAgendaAssistantKey(r);
    const cruce = reservas.find((otra) => {
      if (otra.id === r.id || otra.standby || getAgendaAssistantKey(otra) !== clave) return false;
      const ini = fechaHoraClase(otra.disponibilidad?.fecha, otra.disponibilidad?.hora_inicio);
      const fin = fechaHoraClase(otra.disponibilidad?.fecha, otra.disponibilidad?.hora_fin);
      return ini !== null && fin !== null && ini < nuevoFin && fin > nuevoInicio;
    });
    if (cruce) return appAlert(`${r.profiles?.nombre || 'El alumno'} ya tiene otra clase que se cruza con ese horario.`);

    const bloqueAnterior = r.disponibilidad;
    const { data: nuevoBloque, error: errorBloque } = await supabase
      .from('disponibilidad')
      .insert([{
        fecha,
        hora_inicio: horaInicio,
        hora_fin: horaFin,
        ubicacion: bloqueAnterior?.ubicacion,
        modalidad: bloqueAnterior?.modalidad || 'Presencial',
        cupos_max: 1,
        activo: true
      }])
      .select('id')
      .single();
    if (errorBloque || !nuevoBloque) return appAlert('Error creando el nuevo horario: ' + (errorBloque?.message || 'no se recibió el horario creado.'));

    const tabla = r.tipo_reserva === 'externa' ? 'reservas_externas' : 'reservas';
    const { data: actualizadas, error: errorReserva } = await supabase
      .from(tabla)
      .update({ disponibilidad_id: nuevoBloque.id, standby: false, standby_motivo: null, standby_mensaje: null, standby_desde: null })
      .eq('id', r.id)
      .select('id');
    if (errorReserva || !actualizadas || actualizadas.length === 0) {
      await supabase.from('disponibilidad').delete().eq('id', nuevoBloque.id);
      return appAlert('No se pudo reprogramar la clase: ' + (errorReserva?.message || 'no se encontró la reserva o no tienes permiso.'));
    }

    // Limpieza: si el bloque anterior quedó sin reservas, se elimina para que no aparezca como horario disponible.
    if (bloqueAnterior?.id) {
      const [conteoReservas, conteoExternas] = await Promise.all([
        supabase.from('reservas').select('id', { count: 'exact', head: true }).eq('disponibilidad_id', bloqueAnterior.id),
        supabase.from('reservas_externas').select('id', { count: 'exact', head: true }).eq('disponibilidad_id', bloqueAnterior.id)
      ]);
      if (!conteoReservas.error && !conteoExternas.error && (conteoReservas.count || 0) + (conteoExternas.count || 0) === 0) {
        await supabase.from('disponibilidad').delete().eq('id', bloqueAnterior.id);
      }
    }

    const emailsNoEnviados = await notificarAgenda(
      [r.profiles?.email, profile?.email || session.user.email],
      {
        subject: 'Clase reprogramada • CC Athletics',
        titulo: 'Tu clase fue reprogramada',
        cuerpoHtml: `
          <p>📅 <b>Nueva fecha:</b> ${escapeHtml(formatFechaBonita(fecha))}<br/>
          🕒 <b>Horario:</b> ${escapeHtml(horaInicio)} – ${escapeHtml(horaFin)}</p>
          ${bloqueAnterior?.ubicacion ? `<p>📍 <b>Lugar:</b> ${escapeHtml(bloqueAnterior.ubicacion)}</p>` : ''}
          ${nota ? `<p><b>Nota del coach:</b> ${escapeHtml(nota)}</p>` : ''}
        `,
        esAlerta: false
      }
    );
    if (emailsNoEnviados.length) {
      appAlert(`La clase se reprogramó, pero no se pudo enviar correo a: ${emailsNoEnviados.join(', ')}`);
    }
    setReservaReprogramar(null);
    notify('Clase reprogramada y alumno notificado');
    fetchCoachData();
  };

  const crearEjercicioDesdeFormulario = () => {
    const seriesObjetivo = parseInt(series, 10);
    const repeticionesMinObjetivo = parseInt(repeticionesMin, 10);
    const repeticionesMaxObjetivo = parseInt(repeticionesMax, 10);
    const pesoObjetivo = pesoKg === '' ? null : parseFloat(pesoKg);
    const rpeObjetivo = parseInt(rpe, 10);
    if (!ejercicio.trim() || !fechaEntrenamiento || fechaEntrenamiento < fechaLocalString() ||
      !Number.isInteger(seriesObjetivo) || seriesObjetivo < 1 ||
      !Number.isInteger(repeticionesMinObjetivo) || repeticionesMinObjetivo < 1 ||
      !Number.isInteger(repeticionesMaxObjetivo) || repeticionesMaxObjetivo < repeticionesMinObjetivo) {
      appAlert('Completa el ejercicio, la fecha, las series y un rango de repeticiones válido.');
      return null;
    }
    if ((pesoObjetivo !== null && (!Number.isFinite(pesoObjetivo) || pesoObjetivo < 0)) ||
      !Number.isInteger(rpeObjetivo) || rpeObjetivo < 1 || rpeObjetivo > 10) {
      appAlert('Revisa el peso objetivo y el RPE (de 1 a 10).');
      return null;
    }
    return {
      ejercicio: ejercicio.trim(),
      series: seriesObjetivo,
      repeticiones: repeticionesMinObjetivo,
      repeticiones_min: repeticionesMinObjetivo,
      repeticiones_max: repeticionesMaxObjetivo,
      peso_objetivo_kg: pesoObjetivo,
      rpe_objetivo: rpeObjetivo,
      fecha: fechaEntrenamiento,
      notas_tecnicas: notasTecnicas.trim() || null
    };
  };

  const agregarEjercicioPendiente = () => {
    if (!modoRutinaMultiple) return;
    if (!alumnoSeleccionado) return appAlert('Selecciona un alumno antes de agregar ejercicios.');
    const nuevoEjercicio = crearEjercicioDesdeFormulario();
    if (!nuevoEjercicio) return;

    setEjerciciosPendientes((actuales) => [...actuales, {
      ...nuevoEjercicio,
      borradorId: `${Date.now()}-${Math.random().toString(36).slice(2)}`
    }]);
    setEjercicio('');
    setPesoKg('');
    setNotasTecnicas('');
  };

  const registrarCarga = async (e) => {
    e.preventDefault();
    if (!alumnoSeleccionado) return;

    const ejercicioActual = ejercicio.trim() ? crearEjercicioDesdeFormulario() : null;
    if (ejercicio.trim() && !ejercicioActual) return;

    if (planEditandoId) {
      if (!ejercicioActual) return appAlert('Completa el ejercicio que deseas actualizar.');
      const { data: guardado, error } = await supabase
        .from('entrenamientos_asignados')
        .update({ ...ejercicioActual, alumno_id: alumnoSeleccionado })
        .eq('id', planEditandoId)
        .eq('coach_id', session.user.id)
        .eq('alumno_id', alumnoSeleccionado)
        .select('id')
        .maybeSingle();

      if (error) {
        appAlert('No se pudo actualizar el entrenamiento: ' + error.message);
        return;
      }
      if (!guardado) {
        appAlert('El entrenamiento ya no existe o no tienes permiso para modificarlo.');
        return;
      }

      notify('Entrenamiento actualizado');
      limpiarFormularioEntrenamiento();
      await fetchHistorialAlumno(alumnoSeleccionado);
      return;
    }

    const rutina = modoRutinaMultiple
      ? [...ejerciciosPendientes, ...(ejercicioActual ? [ejercicioActual] : [])]
      : (ejercicioActual ? [ejercicioActual] : []);
    if (rutina.length === 0) return appAlert('Agrega al menos un ejercicio a la rutina.');

    const alumnoAsignado = alumnos.find((alumno) => alumno.id === alumnoSeleccionado);
    const correoCoach = profile?.email || session.user.email;
    setGuardandoRutina(true);
    let rutinaGuardada = false;

    try {
      const { error } = await supabase.from('entrenamientos_asignados').insert(
        rutina.map((item) => {
          const datosEjercicio = { ...item };
          delete datosEjercicio.borradorId;
          return {
            ...datosEjercicio,
            alumno_id: alumnoSeleccionado,
            coach_id: session.user.id
          };
        })
      );
      if (error) {
        appAlert('No se pudo asignar la rutina: ' + error.message);
        return;
      }
      rutinaGuardada = true;

      const listaRutinaHtml = rutina.map((item, index) => {
        const peso = item.peso_objetivo_kg === null ? 'Según indicación' : `${item.peso_objetivo_kg} kg`;
        const nota = item.notas_tecnicas
          ? `<br/><b>Nota técnica:</b> ${escapeHtml(item.notas_tecnicas)}`
          : '';
        return `<li style="margin-bottom:12px;"><b>${index + 1}. ${escapeHtml(item.ejercicio)}</b><br/>
          ${item.series} series • ${item.repeticiones_min}-${item.repeticiones_max} repeticiones • RPE ${item.rpe_objetivo}<br/>
          <b>Fecha:</b> ${escapeHtml(formatFechaBonita(item.fecha))} • <b>Peso:</b> ${escapeHtml(peso)}
          ${nota}</li>`;
      }).join('');
      const nombreAlumno = escapeHtml(alumnoAsignado?.nombre || 'alumno');
      const nombreCoach = escapeHtml(profile?.nombre || 'tu coach');
      const asunto = 'Nueva rutina de entrenamiento • CC Athletics';

      const correoAlumnoEnviado = alumnoAsignado?.email
        ? await enviarNotificacionCorreo({
          to: alumnoAsignado.email,
          subject: asunto,
          titulo: 'Tu coach te asignó una nueva rutina',
          cuerpoHtml: `<p>Hola ${nombreAlumno}, ${nombreCoach} te asignó ${rutina.length} ejercicio(s) para tu entrenamiento:</p><ol>${listaRutinaHtml}</ol>`
        })
        : false;
      const correoCoachEnviado = correoCoach
        ? await enviarNotificacionCorreo({
          to: correoCoach,
          subject: asunto,
          titulo: `Rutina asignada a ${nombreAlumno}`,
          cuerpoHtml: `<p>Se guardó una rutina de ${rutina.length} ejercicio(s) para ${nombreAlumno}.</p><p>Notificación al alumno: <b>${correoAlumnoEnviado ? 'enviada' : 'no enviada; revisa su correo registrado'}</b>.</p><ol>${listaRutinaHtml}</ol>`
        })
        : false;

      const correosFallidos = [];
      if (!correoAlumnoEnviado) {
        correosFallidos.push(alumnoAsignado?.email || `${alumnoAsignado?.nombre || 'alumno'} (sin correo registrado)`);
      }
      if (!correoCoachEnviado) correosFallidos.push(correoCoach || 'coach (sin correo registrado)');

      notify(`Rutina de ${rutina.length} ejercicio(s) asignada`);
      if (correosFallidos.length) {
        appAlert(`La rutina se guardó, pero no se pudo enviar el correo a: ${correosFallidos.join(', ')}`);
      }
      limpiarFormularioEntrenamiento();
      await fetchHistorialAlumno(alumnoSeleccionado);
    } catch (error) {
      appAlert(rutinaGuardada
        ? `La rutina quedó guardada, pero ocurrió un problema al completar la notificación: ${error.message}`
        : `No se pudo asignar la rutina: ${error.message}`);
    } finally {
      setGuardandoRutina(false);
    }
  };

  const publicarComunicado = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from('comunicados').insert([
      { alumno_id: destinatarioNota === 'global' ? null : destinatarioNota, titulo: tituloNota, contenido: contenidoNota }
    ]);
    if (error) {
      appAlert(error.message);
      return;
    }

    const destinatarioObj = destinatarioNota === 'global' ? null : alumnos.find((a) => a.id === destinatarioNota);
    const correoDestino = destinatarioObj?.email || session.user.email;
    const nombreDestino = destinatarioNota === 'global' ? 'Todos los alumnos' : (destinatarioObj?.nombre || 'Alumno');

    await enviarNotificacionCorreo({
      to: correoDestino,
      subject: `📢 Nuevo Aviso CC Athletics: ${tituloNota}`,
      titulo: `${tituloNota} (Para: ${nombreDestino})`,
      cuerpoHtml: `<p>${contenidoNota.replace(/\n/g, '<br/>')}</p>`
    });

    notify('¡Aviso enviado!');
    setTituloNota('');
    setContenidoNota('');
    fetchCoachData();
  };

  const eliminarComunicado = async (id) => {
    await supabase.from('comunicados').delete().eq('id', id);
    notify('Nota eliminada');
    fetchCoachData();
  };

  const exportarReporteCoach = async () => {
    const dataReporte = reservas.map((r) => ({
      Fecha_Clase: r.disponibilidad?.fecha,
      Hora: r.disponibilidad?.hora_inicio?.slice(0, 5),
      Ubicacion: r.disponibilidad?.ubicacion,
      Modalidad: r.disponibilidad?.modalidad || 'Presencial',
      Alumno: r.profiles?.nombre,
      WhatsApp: r.profiles?.telefono || 'No registrado',
      Estado: r.standby ? 'En standby' : r.estado
    }));
    const ws = XLSX.utils.json_to_sheet(dataReporte);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'ReporteAsistencias');
    XLSX.writeFile(wb, `Reporte_CC_Athletics_${new Date().toISOString().split('T')[0]}.xlsx`);

    const filasHtml = dataReporte.slice(0, 15).map(
      (item) => `<li><b>${item.Fecha_Clase}</b> (${item.Hora}) — ${item.Alumno} [${item.Modalidad}]</li>`
    ).join('');

    await enviarNotificacionCorreo({
      to: profile?.email || session.user.email,
      subject: `📊 Reporte de Asistencias • ${new Date().toLocaleDateString('es-CL')}`,
      titulo: `Resumen de Asistencias (${dataReporte.length} registros)`,
      cuerpoHtml: dataReporte.length > 0
        ? `<ul style="padding-left:18px;margin:0;">${filasHtml}</ul>`
        : '<p>No hay reservas registradas en el período.</p>'
    });

    notify('📊 Reporte Excel generado y enviado');
  };

  const clasesFinalizadas = useMemo(() => reservas.filter((r) => {
    if (r.standby) return false;
    const fin = fechaHoraClase(r.disponibilidad?.fecha, r.disponibilidad?.hora_fin);
    return fin !== null && fin <= fechaActual;
  }), [reservas, fechaActual]);

  const clasesFeedbackPendiente = useMemo(() => {
    if (!Array.isArray(resenasReservasIds)) return [];
    const idsConFeedback = new Set(resenasReservasIds);
    return clasesFinalizadas.filter((reserva) =>
      reserva.tipo_reserva !== 'externa' && reserva.alumno_id && !idsConFeedback.has(reserva.id)
    );
  }, [clasesFinalizadas, resenasReservasIds]);

  const alumnosSinPlan = useMemo(() => {
    if (!Array.isArray(alumnosConPlanIds)) return [];
    const idsConPlan = new Set(alumnosConPlanIds);
    return alumnos.filter((alumno) => !idsConPlan.has(alumno.id));
  }, [alumnos, alumnosConPlanIds]);

  const reservasActivas = useMemo(() => reservas.filter((r) => {
    if (r.standby) return false;
    const fin = fechaHoraClase(r.disponibilidad?.fecha, r.disponibilidad?.hora_fin);
    return fin !== null && fin > fechaActual;
  }), [reservas, fechaActual]);

  const esClaseEnCurso = (reserva, ahora = fechaActual) => {
    if (reserva.standby) return false;
    const inicio = fechaHoraClase(reserva.disponibilidad?.fecha, reserva.disponibilidad?.hora_inicio);
    const fin = fechaHoraClase(reserva.disponibilidad?.fecha, reserva.disponibilidad?.hora_fin);
    return inicio !== null && fin !== null && inicio <= ahora && ahora < fin;
  };

  const proximaReservaCoach = useMemo(() => [...reservasActivas].sort((a, b) => {
    const inicioA = fechaHoraClase(a.disponibilidad?.fecha, a.disponibilidad?.hora_inicio)?.getTime() || 0;
    const inicioB = fechaHoraClase(b.disponibilidad?.fecha, b.disponibilidad?.hora_inicio)?.getTime() || 0;
    return inicioA - inicioB;
  })[0] || null, [reservasActivas]);

  const proximaReservaEnCurso = proximaReservaCoach !== null && esClaseEnCurso(proximaReservaCoach);

  const esClaseFinalizada = (reserva) => {
    if (reserva.standby) return false;
    const fin = fechaHoraClase(reserva.disponibilidad?.fecha, reserva.disponibilidad?.hora_fin);
    return fin !== null && fin <= fechaActual;
  };

  const personasAgenda = useMemo(() => {
    const personas = new Map();
    reservas.forEach((reserva) => {
      const clave = getAgendaAssistantKey(reserva);
      if (!personas.has(clave)) {
        personas.set(clave, {
          clave,
          nombre: reserva.profiles?.nombre || 'Alumno sin nombre'
        });
      }
    });
    return [...personas.values()].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  }, [reservas]);

  const inicioSemanaAgenda = useMemo(() => {
    const inicio = new Date(semanaAgenda);
    inicio.setDate(inicio.getDate() - ((inicio.getDay() + 6) % 7));
    inicio.setHours(0, 0, 0, 0);
    return inicio;
  }, [semanaAgenda]);

  const finSemanaAgenda = useMemo(() => {
    const fin = new Date(inicioSemanaAgenda);
    fin.setDate(fin.getDate() + 6);
    return fin;
  }, [inicioSemanaAgenda]);

  const semanaAgendaActual = useMemo(() => {
    const inicio = new Date(fechaActual);
    inicio.setDate(inicio.getDate() - ((inicio.getDay() + 6) % 7));
    return fechaLocalString(inicio);
  }, [fechaActual]);

  const reservasFiltradas = useMemo(() => {
    const hoy = fechaLocalString(fechaActual);
    const inicioSemana = fechaLocalString(inicioSemanaAgenda);
    const finSemana = fechaLocalString(finSemanaAgenda);
    const busqueda = filtroAgendaTexto.trim().toLocaleLowerCase('es');
    return reservas.filter((r) => {
      const f = r.disponibilidad?.fecha || '';
      const fin = fechaHoraClase(f, r.disponibilidad?.hora_fin);
      if (filtroAgenda === 'standby' && !r.standby) return false;
      if (r.standby && filtroAgenda !== 'standby' && filtroAgenda !== 'todas') return false;
      if (filtroAgenda === 'hoy' && f !== hoy) return false;
      if (filtroAgenda === 'proximas' && (fin === null || fin <= fechaActual)) return false;
      if (filtroAgenda === 'finalizadas' && (fin === null || fin > fechaActual)) return false;
      if (filtroFeedbackAgenda === 'pendientes' &&
        (!Array.isArray(resenasReservasIds) || resenasReservasIds.includes(r.id) || fin === null || fin > fechaActual)) return false;
      if (agendaVista === 'semana' && filtroAgenda !== 'standby' && (f < inicioSemana || f > finSemana)) return false;
      if (filtroAgendaAlumno !== 'todos' && getAgendaAssistantKey(r) !== filtroAgendaAlumno) return false;
      if (busqueda) {
        const contenido = [
          r.profiles?.nombre,
          r.profiles?.email || r.email,
          r.disponibilidad?.ubicacion,
          r.disponibilidad?.modalidad
        ].filter(Boolean).join(' ').toLocaleLowerCase('es');
        if (!contenido.includes(busqueda)) return false;
      }
      return true;
    });
  }, [
    reservas,
    filtroAgenda,
    filtroFeedbackAgenda,
    resenasReservasIds,
    fechaActual,
    agendaVista,
    inicioSemanaAgenda,
    finSemanaAgenda,
    filtroAgendaAlumno,
    filtroAgendaTexto
  ]);

  const reservasOrdenadas = useMemo(() => [...reservasFiltradas].sort((a, b) => {
    const inicioA = fechaHoraClase(a.disponibilidad?.fecha, a.disponibilidad?.hora_inicio)?.getTime() || 0;
    const inicioB = fechaHoraClase(b.disponibilidad?.fecha, b.disponibilidad?.hora_inicio)?.getTime() || 0;
    return inicioA - inicioB;
  }), [reservasFiltradas]);

  const reservasAgrupadasPorDia = useMemo(() => {
    const grupos = new Map();
    reservasOrdenadas.forEach((reserva) => {
      const fecha = reserva.disponibilidad?.fecha || 'sin-fecha';
      if (!grupos.has(fecha)) grupos.set(fecha, []);
      grupos.get(fecha).push(reserva);
    });
    return [...grupos.entries()];
  }, [reservasOrdenadas]);

  const agendaVacia = bloquesFuturos.length === 0;

  const diasSemanaLabels = [
    { num: 1, label: 'Lun' }, { num: 2, label: 'Mar' }, { num: 3, label: 'Mié' },
    { num: 4, label: 'Jue' }, { num: 5, label: 'Vie' }, { num: 6, label: 'Sáb' }, { num: 0, label: 'Dom' }
  ];

  const reservasEnStandby = reservas.filter((r) => r.standby);

  const tabs = [
    { id: 'agenda', label: 'Agenda', icon: Calendar, badge: reservasFiltradas.length },
    { id: 'horarios', label: 'Horarios', icon: Clock, badge: bloquesFuturos.length },
    { id: 'reprogramar', label: 'Reprogramar', icon: Timer, badge: reservasEnStandby.length },
    { id: 'cargas', label: 'Cargas', icon: Dumbbell },
    { id: 'notas', label: 'Avisos', icon: Send }
  ];

  const cambiarSemanaAgenda = (cantidad) => {
    setSemanaAgenda((actual) => {
      const siguiente = new Date(actual);
      siguiente.setDate(siguiente.getDate() + (cantidad * 7));
      return siguiente;
    });
  };

  const renderReservaAgenda = (r) => {
    const finalizada = esClaseFinalizada(r);
    const enCurso = esClaseEnCurso(r);
    const bloque = r.disponibilidad;
    return (
      <div key={r.id} className="bg-[#090d12]/90 ring-1 ring-white/[0.07] rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <span className="w-11 h-11 rounded-2xl bg-white/5 ring-1 ring-white/10 flex items-center justify-center text-2xl shrink-0">
            <ProfileAvatar value={r.profiles?.avatar || '👤'} />
          </span>
          <div className="min-w-0">
            <p className="font-black text-white text-sm sm:text-base truncate">{r.profiles?.nombre || 'Alumno sin nombre'}</p>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
              <span className={`font-semibold ${temaActual.textPrimary}`}>
                {bloque?.hora_inicio?.slice(0, 5) || 'Hora pendiente'}
                {bloque?.hora_fin && ` – ${bloque.hora_fin.slice(0, 5)}`}
              </span>
              <span className="px-2 py-0.5 rounded-full text-xs bg-white/5 text-slate-200">
                {bloque?.modalidad || 'Presencial'}
              </span>
              <span className={`px-2 py-0.5 rounded-full text-xs ${r.standby ? 'bg-amber-500/15 text-amber-300 font-bold' : finalizada ? 'bg-slate-700/60 text-slate-200' : enCurso ? 'bg-emerald-500/10 text-emerald-300' : 'bg-cyan-500/10 text-cyan-300'}`}>
                {r.standby ? 'En standby' : finalizada ? 'Finalizada' : enCurso ? 'En curso' : 'Próxima'}
              </span>
            </div>
            {r.standby && (
              <p className="mt-2 text-xs text-amber-200/90 break-words">
                Pendiente de reprogramar · Motivo: {r.standby_motivo || '—'} · Fecha original: {formatFechaBonita(bloque?.fecha)}
              </p>
            )}
            {bloque?.ubicacion && (
              <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-300">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="break-words">{bloque.ubicacion}</span>
                <a
                  href={getGoogleMapsUrl(bloque.ubicacion)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1"
                >
                  Ver mapa <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>
        </div>
        {!finalizada && (
          <div className="flex flex-wrap gap-2 lg:justify-end shrink-0">
            {bloque && !r.standby && (
              <button
                title="Edita el bloque completo para todas las reservas; los asistentes recibirán un aviso."
                onClick={() => setBloqueEditando(bloque)}
                className="px-3.5 py-2 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 text-sm font-bold rounded-xl ring-1 ring-cyan-500/30 active:scale-95 transition-all"
              >
                Editar bloque
              </button>
            )}
            {r.standby ? (
              <button
                onClick={() => setReservaReprogramar(r)}
                className="px-3.5 py-2 bg-lime-400/15 hover:bg-lime-400/25 text-lime-300 text-sm font-bold rounded-xl ring-1 ring-lime-400/40 active:scale-95 transition-all"
              >
                Reprogramar
              </button>
            ) : (
              <button
                onClick={() => setReservaStandby(r)}
                title="Marca la clase como no completada y avisa al alumno; luego podrás reprogramarla."
                className="px-3.5 py-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-sm font-bold rounded-xl ring-1 ring-amber-500/30 active:scale-95 transition-all"
              >
                Poner en standby
              </button>
            )}
            {!enCurso && (
              <button
                onClick={() => iniciarCancelacionReservaCoach(r)}
                className="px-3.5 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-sm font-bold rounded-xl ring-1 ring-rose-500/30 active:scale-95 transition-all"
              >
                Cancelar clase
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  if (subView === 'alumnos') {
    return <CoachAlumnosView alumnos={alumnos} tema={temaActual} onBack={() => setSubView(null)} onUpdated={fetchCoachData} />;
  }

  if (subView === 'excel') {
    return (
      <CoachCargaExcelView
        session={session}
        alumnos={alumnos}
        tema={temaActual}
        notify={notify}
        onBack={() => setSubView(null)}
        onImported={() => {
          fetchCoachData();
          if (alumnoSeleccionado) fetchHistorialAlumno(alumnoSeleccionado);
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <CoachCancelModal
        isOpen={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        reserva={reservaACancelar}
        onConfirm={confirmarCancelacionReservaCoach}
      />
      <CoachStandbyModal
        key={`standby-${reservaStandby?.id || 'none'}`}
        isOpen={reservaStandby !== null}
        onClose={() => setReservaStandby(null)}
        reserva={reservaStandby}
        onConfirm={confirmarStandbyReservaCoach}
      />
      <CoachRescheduleModal
        key={`reprogramar-${reservaReprogramar?.id || 'none'}`}
        isOpen={reservaReprogramar !== null}
        onClose={() => setReservaReprogramar(null)}
        reserva={reservaReprogramar}
        onConfirm={confirmarReprogramacionCoach}
      />
      <CoachAvailabilityEditModal
        key={bloqueEditando?.id || 'edit-block'}
        block={bloqueEditando}
        tema={temaActual}
        onClose={() => setBloqueEditando(null)}
        onSave={guardarEdicionBloque}
      />

      <section
        className="coach-hero-enter coach-hero-shine relative overflow-hidden rounded-[2rem] bg-[#101713] p-6 shadow-2xl shadow-black/25 ring-1 ring-lime-300/15 sm:p-8"
        style={{
          backgroundImage: 'radial-gradient(circle at 88% 8%, rgba(163,230,53,.16), transparent 30%), radial-gradient(circle at 6% 100%, rgba(249,115,22,.1), transparent 34%), linear-gradient(145deg, #121a16, #080c0a 70%)'
        }}
      >
        <div aria-hidden="true" className="coach-hero-mark pointer-events-none absolute -right-8 -bottom-16 rotate-[-18deg] text-lime-300/[0.06]">
          <Dumbbell className="h-56 w-56 sm:h-72 sm:w-72" strokeWidth={1.2} />
        </div>
        <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <span className="coach-hero-item coach-hero-delay-1 inline-flex items-center gap-2 rounded-full border border-lime-300/20 bg-black/25 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-lime-200 sm:text-xs">
              <Dumbbell className="h-4 w-4" /> Coach · CC Athletics
            </span>
            <h2 className="coach-hero-item coach-hero-delay-2 mt-4 text-3xl font-black tracking-tight text-white sm:text-4xl">
              Hola, {profile?.nombre?.split(' ')[0] || 'Coach'}.
            </h2>
            <p className="coach-hero-item coach-hero-delay-3 mt-2 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Tu agenda, tus alumnos y cada entrenamiento bajo control.
            </p>
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap">
            <button
              type="button"
              onClick={irAHorarios}
              className={`coach-hero-item coach-hero-delay-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r ${temaActual.gradient} px-4 py-3 text-sm font-black text-slate-950 shadow-lg shadow-lime-500/10 sm:w-auto`}
            >
              <Plus className="h-4 w-4" /> Publicar horarios
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('cargas')}
              className="coach-hero-item coach-hero-delay-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-black/25 px-4 py-3 text-sm font-bold text-white hover:border-lime-300/30 hover:bg-white/10 sm:w-auto"
            >
              <Dumbbell className="h-4 w-4 text-lime-300" /> Cargar rutina
            </button>
          </div>
        </div>
      </section>

      {agendaVacia && !cargandoCoach && (
        <div className="bg-gradient-to-r from-amber-500/15 via-slate-900 to-amber-500/10 ring-1 ring-amber-500/40 rounded-3xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
          <div className="flex items-center gap-3.5">
            <div className="p-3 bg-amber-500/20 ring-1 ring-amber-500/30 rounded-2xl text-amber-400 shrink-0">
              <AlertTriangle className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">Sin bloques futuros</h3>
              <p className="text-sm text-amber-100/90 mt-1">No hay horarios próximos disponibles. Publica nuevos bloques o agenda una clase directamente.</p>
            </div>
          </div>
          <button
            onClick={irAHorarios}
            className="w-full sm:w-auto px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-lg shrink-0 transition-all active:scale-95"
          >
            Publicar Ahora
          </button>
        </div>
      )}

      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        <button
          type="button"
          aria-label={`Ver directorio de ${alumnos.length} alumnos`}
          onClick={() => setSubView('alumnos')}
          className="group flex w-full flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-4 rounded-2xl sm:rounded-3xl bg-[#121820]/85 p-3 sm:p-5 text-left shadow-xl ring-1 ring-white/[0.08] border-t border-white/[0.10] backdrop-blur-xl hover:ring-lime-300/25"
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
            <div className={`rounded-2xl bg-lime-300/10 p-2 sm:p-3.5 w-fit ${temaActual.textPrimary} transition-transform group-hover:scale-110`}><Users className="h-5 w-5 sm:h-7 sm:w-7" /></div>
            <div><p className="text-[10px] sm:text-xs uppercase font-bold tracking-wider text-slate-300 truncate">Alumnos</p><p className="text-lg sm:text-2xl font-black tabular-nums text-white mt-0.5">{alumnos.length}</p></div>
          </div>
          <ChevronRight className="hidden sm:block w-5 h-5 text-slate-500 group-hover:text-white transition-colors" />
        </button>

        <button
          type="button"
          aria-label={`Ver ${reservasActivas.length} clases próximas`}
          onClick={() => {
            setFiltroAgenda('proximas');
            setAgendaVista('semana');
            setSemanaAgenda(new Date());
            irAAgenda();
          }}
          className="group flex w-full flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-4 rounded-2xl sm:rounded-3xl bg-[#121820]/85 p-3 sm:p-5 text-left shadow-xl ring-1 ring-white/[0.08] border-t border-white/[0.10] backdrop-blur-xl hover:ring-lime-300/25"
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
            <div className="rounded-2xl bg-orange-400/10 p-2 sm:p-3.5 w-fit text-orange-300 transition-transform group-hover:scale-110"><Flame className="h-5 w-5 sm:h-7 sm:w-7" /></div>
            <div><p className="text-[10px] sm:text-xs uppercase font-bold tracking-wider text-slate-300 truncate">Próximas</p><p className="text-lg sm:text-2xl font-black tabular-nums text-white mt-0.5">{reservasActivas.length}</p></div>
          </div>
          <ChevronRight className="hidden sm:block w-5 h-5 text-slate-500 group-hover:text-white transition-colors" />
        </button>

        <button
          type="button"
          aria-label={`Ver ${clasesFinalizadas.length} clases finalizadas`}
          onClick={() => {
            setFiltroAgenda('finalizadas');
            setAgendaVista('lista');
            irAAgenda();
          }}
          className="group flex w-full flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-4 rounded-2xl sm:rounded-3xl bg-[#121820]/85 p-3 sm:p-5 text-left shadow-xl ring-1 ring-white/[0.08] border-t border-white/[0.10] backdrop-blur-xl hover:ring-lime-300/25"
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
            <div className="rounded-2xl bg-emerald-400/10 p-2 sm:p-3.5 w-fit text-emerald-300 transition-transform group-hover:scale-110"><CheckCircle2 className="h-5 w-5 sm:h-7 sm:w-7" /></div>
            <div><p className="text-[10px] sm:text-xs uppercase font-bold tracking-wider text-slate-300 truncate">Finalizadas</p><p className="text-lg sm:text-2xl font-black tabular-nums text-white mt-0.5">{clasesFinalizadas.length}</p></div>
          </div>
          <ChevronRight className="hidden sm:block w-5 h-5 text-slate-500 group-hover:text-white transition-colors" />
        </button>
      </div>


      {/* BARRA DE NAVEGACIÓN FLOTANTE - ICONOS AMPLIADOS */}
      <div role="navigation" aria-label="Secciones del coach" className="hidden sm:grid lg:hidden sticky top-[4.75rem] z-30 grid-cols-5 gap-2 rounded-2xl bg-[#0b100d]/90 p-2 shadow-xl ring-1 ring-lime-300/10 backdrop-blur-xl">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => (t.id === 'agenda' ? irAAgenda() : t.id === 'horarios' ? irAHorarios() : setActiveTab(t.id))}
              className={`py-3 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 min-h-[44px] transition-all active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-300 ${
                active
                  ? `bg-gradient-to-r ${temaActual.gradient} text-slate-950 shadow-lg shadow-lime-500/10`
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{t.label}</span>
              {t.badge > 0 && <span className={`min-w-5 rounded-full px-1.5 py-0.5 text-[10px] font-black tabular-nums ${active ? 'bg-black/10 text-slate-950' : 'bg-white/10 text-slate-200'}`}>{t.badge}</span>}
            </button>
          );
        })}
      </div>

      <nav aria-label="Navegación principal del coach" className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 gap-1 border-t border-lime-300/15 bg-[#080c0a]/95 px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-[0_-12px_30px_rgba(0,0,0,0.3)] backdrop-blur-2xl sm:hidden">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => (t.id === 'agenda' ? irAAgenda() : t.id === 'horarios' ? irAHorarios() : setActiveTab(t.id))}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center min-h-[56px] rounded-2xl py-2 transition-all active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-300 ${
                active ? `bg-gradient-to-r ${temaActual.gradient} text-slate-950 shadow-lg` : 'text-slate-300'
              }`}
            >
              <span className="relative mb-1">
                <Icon className="h-5 w-5" />
                {t.badge > 0 && <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-300 px-1 text-[9px] font-black text-slate-950">{t.badge}</span>}
              </span>
              <span className="text-[10px] font-bold">{t.id === 'reprogramar' ? 'Standby' : t.label}</span>
            </button>
          );
        })}
      </nav>

      {/* LAYOUT ESCRITORIO: barra lateral (lg+) + contenido de la sección activa */}
      <div className="lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] lg:items-start lg:gap-6">
        <nav
          aria-label="Menú lateral del coach"
          className="hidden lg:flex lg:flex-col lg:gap-1.5 sticky top-[4.75rem] z-30 rounded-3xl bg-[#0b100d]/90 p-3 shadow-xl ring-1 ring-lime-300/10 backdrop-blur-xl"
        >
          <p className="px-3 pb-2 pt-1 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Panel del coach</p>
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => (t.id === 'agenda' ? irAAgenda() : t.id === 'horarios' ? irAHorarios() : setActiveTab(t.id))}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[44px] w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-sm font-black transition-all active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-300 ${
                  active
                    ? `bg-gradient-to-r ${temaActual.gradient} text-slate-950 shadow-lg shadow-lime-500/10`
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className="flex-1">{t.label}</span>
                {t.badge > 0 && (
                  <span className={`min-w-5 rounded-full px-1.5 py-0.5 text-center text-[10px] font-black tabular-nums ${active ? 'bg-black/10 text-slate-950' : 'bg-white/10 text-slate-200'}`}>{t.badge}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="min-w-0 space-y-6">

      {activeTab === 'reprogramar' && (
        <div className="bg-slate-900/60 backdrop-blur-xl ring-1 ring-amber-400/20 rounded-3xl p-5 sm:p-6 space-y-5 shadow-xl">
          <div>
            <h2 className="text-xl font-black text-white">Clases por reprogramar</h2>
            <p className="text-sm text-slate-300 mt-1">
              {reservasEnStandby.length} {reservasEnStandby.length === 1 ? 'clase en standby' : 'clases en standby'} esperando nueva fecha
            </p>
          </div>
          {reservasEnStandby.length === 0 ? (
            <EmptyState icon={Timer} title="Nada por reprogramar" description="Cuando pongas una clase en standby aparecerá aquí." />
          ) : (
            <div className="space-y-3">{reservasEnStandby.map(renderReservaAgenda)}</div>
          )}
        </div>
      )}

      {activeTab === 'agenda' && (
        <div ref={agendaSectionRef} id="coach-agenda" className="scroll-mt-24 bg-[#121820]/85 backdrop-blur-xl ring-1 ring-white/[0.08] border-t border-white/[0.10] rounded-3xl p-5 sm:p-6 space-y-5 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-black text-white">
                {filtroAgenda === 'finalizadas' ? 'Clases finalizadas' : 'Agenda de clases'}
              </h2>
              <p className="text-sm text-slate-300 mt-1">
                {reservasFiltradas.length} {reservasFiltradas.length === 1 ? 'clase' : 'clases'} en la vista actual
              </p>
            </div>
            <button onClick={exportarReporteCoach} className={`px-3.5 py-2.5 bg-white/5 hover:bg-white/10 ring-1 ring-white/10 rounded-xl text-sm font-bold ${temaActual.textPrimary} flex items-center gap-2 active:scale-95 transition-all`}>
              <FileText className="w-4 h-4" /> Exportar reporte
            </button>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar clases por estado">
            {[
              { id: 'hoy', label: 'Hoy' },
              { id: 'proximas', label: 'Próximas', count: reservasActivas.length },
              { id: 'finalizadas', label: 'Finalizadas', count: clasesFinalizadas.length },
              { id: 'standby', label: 'En standby', count: reservas.filter((r) => r.standby).length },
              { id: 'todas', label: 'Todas' }
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => {
                  setFiltroAgenda(f.id);
                  if (f.id === 'hoy') setSemanaAgenda(new Date(fechaActual));
                  if (f.id !== 'finalizadas') setFiltroFeedbackAgenda('todas');
                }}
                className={`px-3.5 py-2 rounded-xl text-sm font-bold transition-all ring-1 ${
                  filtroAgenda === f.id
                    ? `bg-gradient-to-r ${temaActual.gradient} text-slate-950 ring-transparent`
                    : 'bg-slate-950 text-slate-200 ring-white/10 hover:bg-white/10'
                }`}
              >
                {f.label}{f.count !== undefined ? ` (${f.count})` : ''}
              </button>
            ))}
          </div>
          {filtroFeedbackAgenda === 'pendientes' && (
            <button
              type="button"
              onClick={() => setFiltroFeedbackAgenda('todas')}
              className="px-3 py-1.5 rounded-lg text-sm font-bold bg-amber-500/10 text-amber-200 ring-1 ring-amber-400/25"
            >
              Solo sin feedback · Quitar filtro
            </button>
          )}

          <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(220px,280px)]">
            <label className="relative block">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={filtroAgendaTexto}
                onChange={(e) => setFiltroAgendaTexto(e.target.value)}
                placeholder="Buscar alumno, correo o ubicación"
                aria-label="Buscar en la agenda"
                className="w-full bg-slate-950 ring-1 ring-white/15 focus:ring-cyan-400/60 rounded-xl pl-10 pr-3.5 py-3 text-sm text-white placeholder:text-slate-400 outline-none"
              />
            </label>
            <select
              value={filtroAgendaAlumno}
              onChange={(e) => setFiltroAgendaAlumno(e.target.value)}
              aria-label="Filtrar agenda por alumno"
              className="w-full bg-slate-950 ring-1 ring-white/15 focus:ring-cyan-400/60 rounded-xl px-3.5 py-3 text-sm text-white outline-none"
            >
              <option value="todos">Todos los alumnos</option>
              {personasAgenda.map((persona) => (
                <option key={persona.clave} value={persona.clave}>{persona.nombre}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-y border-white/10 py-3">
            {agendaVista === 'semana' ? (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => cambiarSemanaAgenda(-1)}
                  aria-label="Semana anterior"
                  className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-950 ring-1 ring-white/10 text-slate-200 hover:text-white hover:bg-white/10"
                >
                  <ChevronRight className="w-5 h-5 rotate-180" />
                </button>
                <p className="min-w-[180px] text-sm font-bold text-white text-center">
                  {inicioSemanaAgenda.toLocaleDateString('es-CL', { day: 'numeric', month: 'short' })}
                  {' – '}
                  {finSemanaAgenda.toLocaleDateString('es-CL', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
                <button
                  type="button"
                  onClick={() => cambiarSemanaAgenda(1)}
                  aria-label="Semana siguiente"
                  className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-950 ring-1 ring-white/10 text-slate-200 hover:text-white hover:bg-white/10"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                {fechaLocalString(inicioSemanaAgenda) !== semanaAgendaActual && (
                  <button
                    type="button"
                    onClick={() => setSemanaAgenda(new Date(fechaActual))}
                    className="px-3 py-2 rounded-xl text-sm font-bold text-cyan-300 hover:bg-cyan-500/10"
                  >
                    Esta semana
                  </button>
                )}
              </div>
            ) : <p className="text-sm text-slate-300">Vista de lista · orden cronológico</p>}
            <div className="flex items-center gap-1 self-start sm:self-auto bg-slate-950 p-1 rounded-xl ring-1 ring-white/10">
              {[
                { id: 'semana', label: 'Semana' },
                { id: 'lista', label: 'Lista' }
              ].map((vista) => (
                <button
                  key={vista.id}
                  type="button"
                  onClick={() => setAgendaVista(vista.id)}
                  className={`px-3.5 py-2 rounded-lg text-sm font-bold transition-colors ${
                    agendaVista === vista.id ? 'bg-white/15 text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {vista.label}
                </button>
              ))}
            </div>
          </div>

          {cargandoCoach ? (
            <SkeletonList rows={4} label="Cargando la agenda…" />
          ) : reservasFiltradas.length === 0 ? (
            <div className="text-center py-12 px-4 bg-slate-950/60 rounded-2xl ring-1 ring-white/5">
              <Inbox className="w-10 h-10 text-slate-500 mx-auto" />
              <p className="text-base font-bold text-slate-200 mt-3">
                {agendaVista === 'semana'
                  ? 'No hay clases que coincidan esta semana'
                  : filtroAgenda === 'finalizadas' ? 'Aún no hay clases finalizadas' : filtroAgenda === 'standby' ? 'No hay clases en standby' : 'No hay clases que coincidan'}
              </p>
              <p className="text-sm text-slate-400 mt-1">Prueba otra semana o ajusta los filtros.</p>
              {(filtroAgendaAlumno !== 'todos' || filtroAgendaTexto) && (
                <button
                  type="button"
                  onClick={() => {
                    setFiltroAgendaAlumno('todos');
                    setFiltroAgendaTexto('');
                  }}
                  className="mt-3 text-sm font-bold text-cyan-300 hover:text-cyan-200"
                >
                  Limpiar búsqueda y alumno
                </button>
              )}
            </div>
          ) : agendaVista === 'semana' ? (
            <div className="space-y-5">
              {reservasAgrupadasPorDia.map(([fecha, reservasDelDia]) => (
                <section key={fecha} className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-base font-black text-white capitalize">
                      {new Date(`${fecha}T00:00:00`).toLocaleDateString('es-CL', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long'
                      })}
                    </h3>
                    <span className="text-sm font-semibold text-slate-300">
                      {reservasDelDia.length} {reservasDelDia.length === 1 ? 'clase' : 'clases'}
                    </span>
                  </div>
                  <div className="space-y-3">{reservasDelDia.map(renderReservaAgenda)}</div>
                </section>
              ))}
            </div>
          ) : (
            <div className="space-y-3">{reservasOrdenadas.map(renderReservaAgenda)}</div>
          )}
        </div>
      )}

      {activeTab === 'horarios' && (
        <div ref={horariosSectionRef} id="coach-horarios" className="scroll-mt-24 grid gap-6 md:grid-cols-2">
          <div className="min-w-0 space-y-6">
            <details className="group overflow-hidden rounded-3xl bg-cyan-950/35 ring-1 ring-cyan-400/20">
              <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 p-4">
                <HelpCircle className="h-5 w-5 shrink-0 text-cyan-300" />
                <span className="min-w-0">
                  <span className="block text-sm font-black text-cyan-100">Guía de agendamiento</span>
                  <span className="mt-0.5 block text-[11px] text-slate-400">Horarios disponibles o citas directas · toca para abrir</span>
                </span>
                <ChevronRight className="ml-auto h-4 w-4 shrink-0 text-cyan-300 transition-transform group-open:rotate-90" />
              </summary>
              <div className="space-y-3 border-t border-cyan-400/15 px-4 pb-4 pt-3 text-xs leading-relaxed text-slate-300">
                <p><b className="text-white">Publicar Horarios</b> crea bloques de disponibilidad, pero no asigna alumnos ni ofrece reserva autónoma desde el portal del alumno. Para confirmar una cita, usa <b>Asignación Directa</b>.</p>
                <p><b className="text-white">Asignación Directa</b> reserva clases para alumnos específicos y les envía una notificación.</p>
                <ol className="list-inside list-decimal space-y-2 pl-1">
                  <li><b className="text-white">Elige alumno(s).</b> Puedes buscar y marcar varios. El orden de selección determina quién recibe el primer turno.</li>
                  <li><b className="text-white">Elige el recorrido.</b> “Una clase” agenda una fecha; “Semanal” repite los días marcados entre dos fechas; “Varias fechas” permite añadir fechas exactas o combinar un período con semanas del mes y días. Puedes dejar semanas sin marcar para saltarlas.</li>
                  <li><b className="text-white">Define la duración.</b> La diferencia entre hora de inicio y término es la duración por alumno. Si eliges varias personas, las citas se asignan una tras otra. Ejemplo: dos alumnos y una clase de 09:00 a 10:00 → 09:00–10:00 y 10:00–11:00.</li>
                  <li><b className="text-white">Confirma.</b> En “Varias fechas”, primero pulsa “Agregar fecha” o “Agregar días seleccionados del período”; luego agenda. Se valida el recorrido completo: si hay una cita superpuesta, un conflicto o falta de cupo, no se guarda parcialmente.</li>
                </ol>
                <p className="border-t border-white/10 pt-3 text-[11px] text-slate-400">Para alguien sin cuenta, cambia “Tipo de cliente” a “Cliente sin cuenta” y completa sus datos. Si el alumno no aparece, usa el buscador antes de seleccionar.</p>
              </div>
            </details>
            <div className="bg-[#121820]/85 backdrop-blur-xl ring-1 ring-white/[0.08] border-t border-white/[0.10] rounded-3xl p-5 sm:p-6 space-y-4 shadow-xl">
              <h2 className="text-lg font-black text-white">Publicar Horarios</h2>
              <p className="rounded-xl bg-cyan-500/10 p-3 text-[11px] leading-relaxed text-cyan-100 ring-1 ring-cyan-400/20">
                Esto crea bloques en tu agenda; no asigna alumnos. Para dejar una clase confirmada, usa Asignación Directa.
              </p>
              <form onSubmit={generarBloquesRecurrentes} className="space-y-3">
                <div className="grid min-w-0 grid-cols-2 gap-2">
                  <label className="min-w-0 text-[11px] font-semibold text-slate-300">Fecha de inicio
                    <input type="date" min={fechaLocalString()} required value={recInicioFecha} onChange={(e) => setRecInicioFecha(e.target.value)} className="mt-1 min-w-0 w-full max-w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-2.5 py-2.5 text-sm text-white sm:px-3" />
                  </label>
                  <label className="min-w-0 text-[11px] font-semibold text-slate-300">Fecha de término
                    <input type="date" min={recInicioFecha || fechaLocalString()} required value={recFinFecha} onChange={(e) => setRecFinFecha(e.target.value)} className="mt-1 min-w-0 w-full max-w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-2.5 py-2.5 text-sm text-white sm:px-3" />
                  </label>
                </div>
                {/* SELECTOR DE DÍAS REDISEÑADO CON GRILLA Y TEMA ACTIVO */}
                <fieldset className="min-w-0 space-y-1.5">
                  <legend className="text-[11px] font-semibold text-slate-300">Días disponibles para agendar</legend>
                  <div className="grid grid-cols-7 gap-1 bg-slate-950 p-1.5 rounded-2xl ring-1 ring-white/10">
                  {diasSemanaLabels.map((d) => (
                    <button
                      key={d.num}
                      type="button"
                      onClick={() => toggleDiaRecurrente(d.num)}
                      aria-pressed={recDias.includes(d.num)}
                      className={`py-2 rounded-xl text-xs font-black transition-all ${
                        recDias.includes(d.num)
                          ? `bg-gradient-to-r ${temaActual.gradient} text-slate-950 shadow-md`
                          : 'text-slate-400 hover:text-white bg-slate-900/60'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                  </div>
                  <p className="text-[10px] text-slate-400" aria-live="polite">
                    {recDias.length
                      ? `Seleccionados: ${diasSemanaLabels.filter((dia) => recDias.includes(dia.num)).map((dia) => dia.label).join(', ')}`
                      : 'Selecciona uno o más días para publicar.'}
                  </p>
                </fieldset>
                <div className="grid grid-cols-3 gap-2">
                  <label className="min-w-0 text-[10px] font-semibold text-slate-300">Hora de inicio
                    <input type="time" required value={recHoraDesde} onChange={(e) => setRecHoraDesde(e.target.value)} className="mt-1 min-w-0 w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-2 py-2.5 text-xs text-white" />
                  </label>
                  <label className="min-w-0 text-[10px] font-semibold text-slate-300">Hora de término
                    <input type="time" required value={recHoraHasta} onChange={(e) => setRecHoraHasta(e.target.value)} className="mt-1 min-w-0 w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-2 py-2.5 text-xs text-white" />
                  </label>
                  <label className="min-w-0 text-[10px] font-semibold text-slate-300">Duración
                    <select value={recDuracionMin} onChange={(e) => setRecDuracionMin(e.target.value)} className="mt-1 min-w-0 w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-2 py-2.5 text-xs text-white">
                      <option value={60} className="bg-slate-950 text-white">60m</option>
                      <option value={45} className="bg-slate-950 text-white">45m</option>
                    </select>
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="min-w-0 text-[10px] font-semibold text-slate-300">Modalidad
                    <select value={recModalidad} onChange={(e) => setRecModalidad(e.target.value)} className="mt-1 w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-3 py-2.5 text-xs text-white">
                      <option value="Presencial" className="bg-slate-950 text-white">📍 Presencial</option>
                      <option value="Online" className="bg-slate-950 text-white">💻 Online</option>
                    </select>
                  </label>
                  <label className="min-w-0 text-[10px] font-semibold text-slate-300">Cupos por clase
                    <input type="number" min="1" max="50" required value={recCuposMax} onChange={(e) => setRecCuposMax(e.target.value)} className="mt-1 w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-3 py-2.5 text-xs text-white" />
                  </label>
                </div>
                <label className="block text-[10px] font-semibold text-slate-300">Ubicación o enlace
                  <input type="text" required value={recUbicacion} onChange={(e) => setRecUbicacion(e.target.value)} className="mt-1 w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-3 py-2.5 text-xs text-white" />
                </label>
                <button
                  type="submit"
                  disabled={publicandoHorarios || recDias.length === 0}
                  className={`w-full bg-gradient-to-r ${temaActual.gradient} text-slate-950 font-black py-3 rounded-2xl text-xs active:scale-95 transition-all shadow-lg disabled:cursor-not-allowed disabled:opacity-50`}
                >
                  {publicandoHorarios ? 'Publicando horarios...' : 'Publicar Horarios'}
                </button>
              </form>
            </div>

            <div className="bg-[#121820]/85 backdrop-blur-xl ring-1 ring-white/[0.08] border-t border-white/[0.10] rounded-3xl p-5 sm:p-6 space-y-3 shadow-xl">
              <h3 className="font-black text-sm text-cyan-400 flex items-center gap-1.5">
                <UserCheck className="w-4 h-4" /> Asignación Directa de Clases
              </h3>
              <p className="text-xs text-slate-400">Agenda clases puntuales o un recorrido mensual. Si eliges varios alumnos, se asignan citas individuales consecutivas.</p>

              <form onSubmit={asignarClaseDirectaCoach} className="min-w-0 space-y-3">
                <label className="block text-[11px] font-semibold text-slate-300">Tipo de cliente
                  <select value={dirAlumnoId === '__externo__' ? '__externo__' : 'alumnos'} onChange={(e) => {
                    const esExterno = e.target.value === '__externo__';
                    setDirAlumnoId(esExterno ? '__externo__' : '');
                    if (esExterno) {
                      setDirAlumnoIds([]);
                      setDirAlumnoBusqueda('');
                    }
                  }} className="mt-1 w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-3 py-2.5 text-xs text-white">
                    <option value="alumnos" className="bg-slate-950 text-white">Alumnos registrados</option>
                    <option value="__externo__" className="bg-slate-950 text-white">Cliente sin cuenta</option>
                  </select>
                </label>
                {dirAlumnoId !== '__externo__' && (
                  <div className="min-w-0 space-y-2 rounded-xl bg-slate-950/70 p-3 ring-1 ring-white/10">
                    <label className="block text-[11px] font-semibold text-slate-300">
                      Alumnos · {dirAlumnoIds.length} {dirAlumnoIds.length === 1 ? 'seleccionado' : 'seleccionados'}
                      <input type="search" value={dirAlumnoBusqueda} onChange={(e) => setDirAlumnoBusqueda(e.target.value)} placeholder="Buscar por nombre o correo" className="mt-1 w-full rounded-xl bg-slate-950 px-3 py-2.5 text-sm text-white ring-1 ring-white/10 placeholder:text-slate-500" />
                    </label>
                    {dirAlumnoIds.length > 0 && (
                      <div role="group" aria-label="Alumnos seleccionados" className="flex flex-wrap gap-1.5">
                        {dirAlumnoIds.map((id, index) => {
                          const alumno = alumnos.find((item) => item.id === id);
                          if (!alumno) return null;
                          return (
                            <button key={id} type="button" onClick={() => toggleAlumnoAsignacion(id)} aria-label={`Quitar a ${alumno.nombre} de la selección`} className="max-w-full truncate rounded-full bg-cyan-500/15 px-2.5 py-1 text-[10px] font-bold text-cyan-200 ring-1 ring-cyan-400/20">
                              {index + 1}. {alumno.nombre} · Quitar
                            </button>
                          );
                        })}
                      </div>
                    )}
                    <div className="max-h-48 space-y-1 overflow-y-auto overscroll-contain">
                      {alumnos
                        .filter((alumno) => `${alumno.nombre || ''} ${alumno.email || ''}`.toLocaleLowerCase().includes(dirAlumnoBusqueda.trim().toLocaleLowerCase()))
                        .map((alumno) => (
                          <label key={alumno.id} className="flex min-h-11 items-center gap-3 rounded-lg px-2.5 py-2 text-sm text-slate-200 hover:bg-white/5">
                            <input type="checkbox" checked={dirAlumnoIds.includes(alumno.id)} onChange={() => toggleAlumnoAsignacion(alumno.id)} className="h-4 w-4 shrink-0 accent-cyan-400" />
                            <span className="min-w-0 truncate">{alumno.nombre}</span>
                          </label>
                        ))}
                      {alumnos.length === 0 && <p className="px-2 py-3 text-xs text-slate-400">No hay alumnos registrados.</p>}
                      {alumnos.length > 0 && !alumnos.some((alumno) => `${alumno.nombre || ''} ${alumno.email || ''}`.toLocaleLowerCase().includes(dirAlumnoBusqueda.trim().toLocaleLowerCase())) && (
                        <p className="px-2 py-3 text-xs text-slate-400">No hay alumnos que coincidan con la búsqueda.</p>
                      )}
                    </div>
                    {dirAlumnoIds.length > 1 && dirHoraFin > dirHoraInicio && (
                      <div className="rounded-lg bg-cyan-500/10 p-2.5 text-[11px] text-cyan-100 ring-1 ring-cyan-400/20">
                        <p className="font-bold">Sesiones individuales consecutivas · {obtenerMinutosHora(dirHoraFin) - obtenerMinutosHora(dirHoraInicio)} min cada una</p>
                        {dirModo === 'fechas' ? (
                          <p className="mt-1">Orden: {dirAlumnoIds.map((id) => alumnos.find((alumno) => alumno.id === id)?.nombre).filter(Boolean).join(' → ')}</p>
                        ) : (
                          <ol className="mt-1 space-y-0.5">
                            {dirAlumnoIds.map((id) => alumnos.find((alumno) => alumno.id === id)).filter(Boolean).map((alumno, index) => {
                              const duracion = obtenerMinutosHora(dirHoraFin) - obtenerMinutosHora(dirHoraInicio);
                              const inicio = obtenerMinutosHora(dirHoraInicio) + index * duracion;
                              return <li key={alumno.id}>{index + 1}. {alumno.nombre} · {formatearMinutosHora(inicio)} - {formatearMinutosHora(inicio + duracion)}</li>;
                            })}
                          </ol>
                        )}
                      </div>
                    )}
                  </div>
                )}
                {dirAlumnoId === '__externo__' && (
                  <div className="grid grid-cols-1 gap-2 rounded-xl bg-slate-950/70 p-3 ring-1 ring-cyan-500/20 sm:grid-cols-2">
                    <input type="text" required value={dirNombreExterno} onChange={(e) => setDirNombreExterno(e.target.value)} placeholder="Nombre del cliente" className="w-full rounded-xl bg-slate-950 px-3 py-2.5 text-xs text-white ring-1 ring-white/10" />
                    <input type="email" required value={dirEmailExterno} onChange={(e) => setDirEmailExterno(e.target.value)} placeholder="Correo para confirmación" className="w-full rounded-xl bg-slate-950 px-3 py-2.5 text-xs text-white ring-1 ring-white/10" />
                    <input type="tel" value={dirTelefonoExterno} onChange={(e) => setDirTelefonoExterno(e.target.value)} placeholder="Teléfono (opcional)" className="w-full rounded-xl bg-slate-950 px-3 py-2.5 text-xs text-white ring-1 ring-white/10 sm:col-span-2" />
                    <p className="text-[11px] text-slate-400 sm:col-span-2">La reserva se enviará a este correo. Si el cliente crea una cuenta después, confirma con el coach que aparezca asociada.</p>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-xl ring-1 ring-white/10">
                  {[
                    { id: 'unica', label: 'Una clase' },
                    { id: 'semanal', label: 'Repetir cada semana' },
                    { id: 'fechas', label: 'Elegir fechas' }
                  ].map((modo) => (
                    <button
                      key={modo.id}
                      type="button"
                      onClick={() => setDirModo(modo.id)}
                      className={`py-2 rounded-lg text-[11px] font-bold transition-all ${dirModo === modo.id ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'}`}
                    >
                      {modo.label}
                    </button>
                  ))}
                </div>

                {dirModo === 'semanal' ? (
                  <>
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-bold text-slate-200">1. ¿Por cuánto tiempo?</p>
                      <div className="grid grid-cols-2 gap-1.5">
                        {[
                          { label: 'Solo esta semana', dias: 'semana-actual' },
                          { label: 'Próxima semana', dias: 'semana-proxima' },
                          { label: 'Próximas 4 semanas', dias: 28 },
                          { label: 'Hasta fin de mes', dias: 'fin-mes' }
                        ].map((atajo) => (
                          <button
                            key={atajo.label}
                            type="button"
                            onClick={() => {
                              const hoy = new Date();
                              hoy.setHours(12, 0, 0, 0);
                              const finSemana = new Date(hoy);
                              finSemana.setDate(hoy.getDate() + ((7 - hoy.getDay()) % 7));
                              let ini = hoy;
                              let fin;
                              if (atajo.dias === 'semana-actual') fin = finSemana;
                              else if (atajo.dias === 'semana-proxima') {
                                ini = new Date(finSemana); ini.setDate(ini.getDate() + 1);
                                fin = new Date(ini); fin.setDate(ini.getDate() + 6);
                              } else if (atajo.dias === 'fin-mes') fin = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0, 12);
                              else { fin = new Date(hoy); fin.setDate(hoy.getDate() + atajo.dias - 1); }
                              setDirFechaInicio(fechaLocalString(ini));
                              setDirFechaFin(fechaLocalString(fin));
                            }}
                            className="min-h-11 rounded-xl bg-cyan-500/10 px-2 text-[11px] font-bold text-cyan-200 ring-1 ring-cyan-400/25 hover:bg-cyan-500/20 active:scale-95"
                          >
                            {atajo.label}
                          </button>
                        ))}
                      </div>
                      <p className="text-[10px] text-slate-500">O elige las fechas a mano:</p>
                    </div>
                    <div className="grid min-w-0 grid-cols-2 gap-2">
                      <label className="min-w-0 text-[10px] text-slate-400">Desde
                        <input type="date" min={fechaLocalString()} required value={dirFechaInicio} onChange={(e) => setDirFechaInicio(e.target.value)} className="mt-1 min-w-0 w-full max-w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-2.5 py-2.5 text-sm text-white sm:px-3" />
                      </label>
                      <label className="min-w-0 text-[10px] text-slate-400">Hasta
                        <input type="date" min={dirFechaInicio || fechaLocalString()} required value={dirFechaFin} onChange={(e) => setDirFechaFin(e.target.value)} className="mt-1 min-w-0 w-full max-w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-2.5 py-2.5 text-sm text-white sm:px-3" />
                      </label>
                    </div>
                    <p className="text-[11px] font-bold text-slate-200">2. ¿Qué días de la semana?</p>
                    <div className="grid grid-cols-7 gap-1 bg-slate-950 p-1 rounded-xl ring-1 ring-white/10">
                      {diasSemanaLabels.map((dia) => (
                        <button
                          key={dia.num}
                          type="button"
                          onClick={() => toggleDiaAsignacion(dia.num)}
                          aria-pressed={dirDias.includes(dia.num)}
                          className={`min-w-0 py-2.5 rounded-lg text-[10px] font-black ${dirDias.includes(dia.num) ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'}`}
                        >
                          {dia.label}
                        </button>
                      ))}
                    </div>
                    <div aria-live="polite" className="rounded-lg bg-cyan-500/10 px-3 py-2 text-[11px] text-cyan-100 ring-1 ring-cyan-400/20">
                      {!dirFechaInicio || !dirFechaFin
                        ? 'Elige Desde y Hasta para ver cuántas clases se agendarán.'
                        : dirFechaFin < dirFechaInicio
                          ? 'La fecha Hasta debe ser igual o posterior a Desde.'
                          : dirDias.length === 0
                            ? 'Selecciona al menos un día de la semana.'
                            : fechasSemanalesPreview.length === 0
                              ? 'No hay fechas que coincidan con los días elegidos.'
                              : <>
                                  <span className="block font-bold">
                                    Se agendarán {fechasSemanalesPreview.length} {fechasSemanalesPreview.length === 1 ? 'clase' : 'clases'}.
                                  </span>
                                  <span className="mt-1 block text-cyan-100/80">
                                    Fechas: {fechasSemanalesPreview.slice(0, 3).map(formatFechaBonita).join(', ')}
                                    {fechasSemanalesPreview.length > 3 ? ` y ${fechasSemanalesPreview.length - 3} más` : ''}
                                  </span>
                                </>}
                    </div>
                  </>
                ) : dirModo === 'unica' ? (
                  <input
                    type="date"
                    min={fechaLocalString()}
                    required
                    value={dirFecha}
                    onChange={(e) => setDirFecha(e.target.value)}
                    aria-label="Fecha de la clase"
                    className="min-w-0 w-full max-w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-2.5 py-2.5 text-sm text-white sm:px-3"
                  />
                ) : null}

                <div className="grid grid-cols-2 gap-2">
                  <label className="text-[10px] text-slate-400">Hora de inicio
                    <input type="time" required value={dirHoraInicio} onChange={(e) => setDirHoraInicio(e.target.value)} className="mt-1 w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-2 py-2.5 text-xs text-white" />
                  </label>
                  <label className="text-[10px] text-slate-400">Hora de término
                    <input type="time" required value={dirHoraFin} onChange={(e) => setDirHoraFin(e.target.value)} className="mt-1 w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-2 py-2.5 text-xs text-white" />
                  </label>
                </div>

                {dirModo === 'fechas' && (
                  <div className="min-w-0 space-y-3 rounded-2xl bg-slate-950/60 p-3 ring-1 ring-white/10 sm:p-4">
                    <div className="space-y-2">
                      <p className="text-xs font-bold text-slate-200">Añadir una fecha puntual</p>
                      <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
                        <input type="date" min={fechaLocalString()} value={dirFecha} onChange={(e) => setDirFecha(e.target.value)} aria-label="Fecha puntual para agregar" className="min-w-0 w-full max-w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-2.5 py-2.5 text-sm text-white sm:px-3" />
                        <button type="button" onClick={agregarFechaAsignacion} className="min-h-11 w-full sm:w-auto px-4 bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-500/30 rounded-xl text-xs font-bold">Agregar fecha</button>
                      </div>
                    </div>

                    <div className="space-y-2 border-t border-white/10 pt-3">
                      <div>
                        <p className="text-xs font-bold text-slate-200">Añadir por período</p>
                        <p className="mt-1 text-[11px] leading-relaxed text-slate-400">Elige un rango, las semanas del mes y los días. También puedes agregar fechas exactas arriba.</p>
                      </div>
                      <div className="grid min-w-0 grid-cols-2 gap-2">
                        <label className="min-w-0 text-[10px] text-slate-400">Desde
                          <input type="date" min={fechaLocalString()} value={dirFechaInicio} onChange={(e) => setDirFechaInicio(e.target.value)} className="mt-1 min-w-0 w-full max-w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-2.5 py-2.5 text-sm text-white sm:px-3" />
                        </label>
                        <label className="min-w-0 text-[10px] text-slate-400">Hasta
                          <input type="date" min={dirFechaInicio || fechaLocalString()} value={dirFechaFin} onChange={(e) => setDirFechaFin(e.target.value)} className="mt-1 min-w-0 w-full max-w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-2.5 py-2.5 text-sm text-white sm:px-3" />
                        </label>
                      </div>
                      <fieldset className="space-y-1.5">
                        <legend className="text-[10px] font-semibold text-slate-300">Semanas del mes (lunes a domingo)</legend>
                        <div className="grid grid-cols-6 gap-1">
                        {[1, 2, 3, 4, 5, 6].map((semana) => (
                          <button
                            key={semana}
                            type="button"
                            onClick={() => toggleSemanaMesAsignacion(semana)}
                            aria-label={`Semana ${semana} de cada mes`}
                            aria-pressed={dirSemanasMes.includes(semana)}
                            className={`min-w-0 rounded-lg py-2.5 text-xs font-black ${dirSemanasMes.includes(semana) ? 'bg-cyan-500 text-slate-950' : 'bg-slate-950 text-slate-400 ring-1 ring-white/10'}`}
                          >
                            {semana}
                          </button>
                        ))}
                        </div>
                      </fieldset>
                      <p className="text-[10px] text-slate-500">Si eliges varios meses, el número de semana se repite en cada mes.</p>
                      <fieldset className="space-y-1.5">
                        <legend className="text-[10px] font-semibold text-slate-300">Días de la semana</legend>
                        <div className="grid grid-cols-7 gap-1 rounded-xl bg-slate-950 p-1 ring-1 ring-white/10">
                          {diasSemanaLabels.map((dia) => (
                            <button
                              key={dia.num}
                              type="button"
                              onClick={() => toggleDiaAsignacion(dia.num)}
                              aria-pressed={dirDias.includes(dia.num)}
                              className={`min-w-0 rounded-lg py-2.5 text-[10px] font-black ${dirDias.includes(dia.num) ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'}`}
                            >
                              {dia.label}
                            </button>
                          ))}
                        </div>
                      </fieldset>
                      <button type="button" onClick={agregarRangoFechasAsignacion} className="min-h-11 w-full rounded-xl bg-cyan-500/15 px-4 text-xs font-bold text-cyan-300 ring-1 ring-cyan-500/30">
                        Agregar días seleccionados del período
                      </button>
                    </div>

                    <div className="border-t border-white/10 pt-3">
                      <p className="mb-2 text-xs font-bold text-slate-200" aria-live="polite">
                        Fechas seleccionadas · {dirFechas.length}
                      </p>
                      {dirFechas.length > 0 ? (
                        <ul className="max-h-48 space-y-1.5 overflow-y-auto overscroll-contain pr-1">
                          {dirFechas.map((sesion) => (
                            <li key={`${sesion.fecha}_${sesion.hora_inicio}`} className="flex min-w-0 items-center justify-between gap-3 rounded-lg bg-slate-950 px-3 py-2.5 text-[11px] text-slate-300">
                              <span className="min-w-0 break-words">{formatFechaBonita(sesion.fecha)} · {sesion.hora_inicio} - {sesion.hora_fin}</span>
                              <button type="button" aria-label={`Quitar fecha ${formatFechaBonita(sesion.fecha)}`} onClick={() => setDirFechas((prev) => prev.filter((s) => s.fecha !== sesion.fecha || s.hora_inicio !== sesion.hora_inicio))} className="shrink-0 rounded-lg px-2 py-1 text-rose-400 font-bold">Quitar</button>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-[11px] text-slate-400">Agrega fechas puntuales o selecciona un período para continuar.</p>
                      )}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <select value={dirModalidad} onChange={(e) => setDirModalidad(e.target.value)} className="w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-3 py-2.5 text-xs text-white">
                    <option value="Presencial" className="bg-slate-950 text-white">📍 Presencial</option>
                    <option value="Online" className="bg-slate-950 text-white">💻 Online</option>
                  </select>
                  <input type="text" required value={dirUbicacion} onChange={(e) => setDirUbicacion(e.target.value)} placeholder="Ubicación (Ej. Gimnasio Ñuñoa / Zoom)" className="w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-3 py-2.5 text-xs text-white" />
                </div>

                <button
                  type="submit"
                  disabled={(dirAlumnoId !== '__externo__' && dirAlumnoIds.length === 0) ||
                    (dirModo === 'fechas' && dirFechas.length === 0) ||
                    (dirModo === 'semanal' && fechasSemanalesPreview.length === 0)}
                  className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 text-slate-950 font-black py-3 rounded-2xl text-xs active:scale-95 transition-all shadow-lg shadow-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {dirModo === 'fechas' && dirFechas.length === 0
                    ? 'Agrega fechas para continuar'
                    : dirAlumnoId !== '__externo__' && dirAlumnoIds.length === 0
                      ? 'Selecciona al menos un alumno'
                      : dirModo === 'semanal'
                        ? fechasSemanalesPreview.length === 0
                          ? 'Selecciona fechas y días para continuar'
                          : `Agendar ${fechasSemanalesPreview.length * (dirAlumnoId === '__externo__' ? 1 : dirAlumnoIds.length)} ${fechasSemanalesPreview.length * (dirAlumnoId === '__externo__' ? 1 : dirAlumnoIds.length) === 1 ? 'clase' : 'clases'} · ${fechasSemanalesPreview.length} ${fechasSemanalesPreview.length === 1 ? 'fecha' : 'fechas'} por persona y notificar`
                        : `Agendar ${dirModo === 'fechas' ? dirFechas.length * (dirAlumnoId === '__externo__' ? 1 : dirAlumnoIds.length) : dirAlumnoId === '__externo__' ? 1 : dirAlumnoIds.length} ${dirModo === 'fechas' ? 'clases' : dirAlumnoId === '__externo__' || dirAlumnoIds.length === 1 ? 'clase' : 'clases'} y notificar`}
                </button>
              </form>
            </div>

            <div className="bg-slate-900/60 ring-1 ring-rose-500/25 rounded-3xl p-5 space-y-3">
              <h3 className="font-bold text-sm text-rose-400">Cancelación Masiva</h3>
              <form onSubmit={cancelarHorariosMasivo} className="space-y-3">
                <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-xl ring-1 ring-white/5">
                  <button type="button" onClick={() => setMasivoTipo('rango')} className={`py-1 rounded-lg text-xs font-bold ${masivoTipo === 'rango' ? 'bg-rose-500 text-white' : 'text-slate-400'}`}>Rango</button>
                  <button type="button" onClick={() => setMasivoTipo('dia')} className={`py-1 rounded-lg text-xs font-bold ${masivoTipo === 'dia' ? 'bg-rose-500 text-white' : 'text-slate-400'}`}>Día Fijo</button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input type="date" required value={masivoDesde} onChange={(e) => setMasivoDesde(e.target.value)} className="w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-3 py-2 text-xs text-white" />
                  <input type="date" required value={masivoHasta} onChange={(e) => setMasivoHasta(e.target.value)} className="w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-3 py-2 text-xs text-white" />
                </div>
                {masivoTipo === 'dia' && (
                  <select value={masivoDiaSemana} onChange={(e) => setMasivoDiaSemana(e.target.value)} className="w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-3 py-2 text-xs text-white">
                    <option value={6} className="bg-slate-950 text-white">Sábado</option>
                    <option value={0} className="bg-slate-950 text-white">Domingo</option>
                    <option value={1} className="bg-slate-950 text-white">Lunes</option>
                  </select>
                )}
                <button type="submit" className="w-full bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/30 font-bold py-2.5 rounded-2xl text-xs active:scale-95 transition-all">Ejecutar Cancelación</button>
              </form>
            </div>
          </div>

          <div className="bg-[#121820]/85 backdrop-blur-xl ring-1 ring-white/[0.08] border-t border-white/[0.10] rounded-3xl p-5 sm:p-6 shadow-xl">
            <h2 className="text-lg font-black mb-1 text-white">Próximos bloques ({bloquesFuturos.length})</h2>
            <p className="text-xs text-slate-400 mb-4">Los bloques que ya comenzaron o vencieron no aparecen en esta lista.</p>
            <div className="space-y-2.5 max-h-[650px] overflow-y-auto pr-1">
              {cargandoCoach ? (
                <SkeletonList rows={3} label="Cargando horarios…" />
              ) : bloquesFuturos.length === 0 ? (
                <p className="rounded-2xl bg-slate-950/70 px-4 py-6 text-center text-sm text-slate-400">
                  No hay bloques próximos. Publica disponibilidad para nuevas fechas.
                </p>
              ) : bloquesFuturos.map((d) => (
                <div key={d.id} className="bg-[#090d12]/90 ring-1 ring-white/[0.07] rounded-2xl p-3.5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-black text-white capitalize">{formatFechaBonita(d.fecha)} • {d.hora_inicio?.slice(0, 5)}</p>
                    <p className={`text-[11px] ${temaActual.textPrimary} font-semibold mt-0.5`}>{d.modalidad || 'Presencial'} • Ubicación: {d.ubicacion} • Máx: {d.cupos_max || 1}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setBloqueEditando(d)} className="inline-flex items-center gap-1 rounded-xl bg-cyan-500/10 px-3 py-1.5 text-xs font-bold text-cyan-300 ring-1 ring-cyan-500/20 hover:bg-cyan-500/20">
                      <Pencil className="h-3.5 w-3.5" /> Editar
                    </button>
                    <button onClick={() => cancelarBloqueCoach(d.id)} className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-bold rounded-xl active:scale-95 transition-all">Borrar</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'cargas' && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-6">
            <div className="bg-[#121820]/85 backdrop-blur-xl ring-1 ring-white/[0.08] border-t border-white/[0.10] rounded-3xl p-5 flex items-center justify-between shadow-xl">
              <div>
                <h2 className="text-base font-black text-white">Importar agenda y entrenamientos</h2>
                <p className="text-sm text-slate-300">Carga clases y planes desde Excel/CSV</p>
              </div>
              <button
                onClick={() => setSubView('excel')}
                className={`px-4 py-2.5 bg-gradient-to-r ${temaActual.gradient} text-slate-950 font-black rounded-xl text-sm flex items-center gap-2 active:scale-95 transition-all shadow-lg`}
              >
                <Upload className="w-4 h-4" /> Importar
              </button>
            </div>

            <div className="bg-[#121820]/85 backdrop-blur-xl ring-1 ring-white/[0.08] border-t border-white/[0.10] rounded-3xl p-5 sm:p-6 space-y-4 shadow-xl">
              <h2 className="text-lg font-black text-white">{planEditandoId ? 'Editar entrenamiento asignado' : 'Asignar entrenamiento al alumno'}</h2>
              <form onSubmit={registrarCarga} className="space-y-3.5">
                <select
                  value={alumnoSeleccionado}
                  onChange={(e) => {
                    const alumnoId = e.target.value;
                    limpiarFormularioEntrenamiento();
                    setAlumnoSeleccionado(alumnoId);
                    if (alumnoId) fetchHistorialAlumno(alumnoId);
                    else {
                      setHistorialAlumno([]);
                      setEntrenamientosAlumno([]);
                      setResenasAlumno([]);
                    }
                  }}
                  required
                  disabled={Boolean(planEditandoId) || ejerciciosPendientes.length > 0}
                  className="w-full bg-slate-950 ring-1 ring-white/10 rounded-2xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-emerald-500"
                >
                  <option value="" className="bg-slate-950 text-white">-- Selecciona un alumno --</option>
                  {alumnos.map((a) => <option key={a.id} value={a.id} className="bg-slate-950 text-white">{a.nombre}</option>)}
                </select>
                {ejerciciosPendientes.length > 0 && (
                  <p className="text-xs text-slate-300">
                    Hay ejercicios en borrador.
                    <button type="button" onClick={limpiarFormularioEntrenamiento} className="ml-1 font-bold text-cyan-300 hover:text-cyan-200">
                      Descartarlos para salir del modo múltiple o cambiar de alumno
                    </button>
                  </p>
                )}
                {!planEditandoId && (
                  <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-cyan-500/10 p-3 ring-1 ring-cyan-500/30">
                    <input
                      type="checkbox"
                      checked={modoRutinaMultiple}
                      disabled={modoRutinaMultiple && ejerciciosPendientes.length > 0}
                      onChange={(e) => setModoRutinaMultiple(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-cyan-400 disabled:cursor-not-allowed"
                    />
                    <span>
                      <span className="block text-sm font-bold text-cyan-100">¿Son varios ejercicios? Activa aquí</span>
                      <span className="mt-1 block text-xs text-slate-300">
                        {modoRutinaMultiple
                          ? 'Agrega cada ejercicio a la lista y asigna toda la rutina al final.'
                          : 'Activa esta opción para preparar y asignar varios ejercicios juntos.'}
                      </span>
                    </span>
                  </label>
                )}
                <input type="text" required={Boolean(planEditandoId)} placeholder="Ejercicio (Ej. Prensa 45°)" value={ejercicio} onChange={(e) => setEjercicio(e.target.value)} className="w-full bg-slate-950 ring-1 ring-white/10 rounded-2xl px-4 py-3 text-sm text-white" />
                <div className="grid grid-cols-2 gap-2">
                  <label className="text-xs font-bold uppercase tracking-wide text-slate-300">Fecha indicada
                    <input type="date" required={Boolean(planEditandoId || ejercicio.trim())} min={fechaLocalString()} value={fechaEntrenamiento} onChange={(e) => setFechaEntrenamiento(e.target.value)} className="mt-1 w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-3 py-3 text-sm text-white" />
                  </label>
                  <label className="text-xs font-bold uppercase tracking-wide text-slate-300">RPE objetivo
                    <input type="number" min="1" max="10" required={Boolean(planEditandoId || ejercicio.trim())} value={rpe} onChange={(e) => setRpe(e.target.value)} className="mt-1 w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-3 py-3 text-base text-white" />
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <label className="min-w-0 text-xs font-bold uppercase tracking-wide text-slate-300">Series
                    <input type="number" min="1" step="1" required={Boolean(planEditandoId || ejercicio.trim())} value={series} onChange={(e) => setSeries(e.target.value)} className="mt-1 w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-3 py-3 text-base text-white" />
                  </label>
                  <label className="min-w-0 text-xs font-bold uppercase tracking-wide text-slate-300">Reps. desde
                    <input type="number" min="1" step="1" required={Boolean(planEditandoId || ejercicio.trim())} aria-label="Repeticiones mínimas" value={repeticionesMin} onChange={(e) => setRepeticionesMin(e.target.value)} className="mt-1 w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-3 py-3 text-base text-white" />
                  </label>
                  <label className="min-w-0 text-xs font-bold uppercase tracking-wide text-slate-300">Reps. hasta
                    <input type="number" min="1" step="1" required={Boolean(planEditandoId || ejercicio.trim())} aria-label="Repeticiones máximas" value={repeticionesMax} onChange={(e) => setRepeticionesMax(e.target.value)} className="mt-1 w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-3 py-3 text-base text-white" />
                  </label>
                  <label className="min-w-0 text-xs font-bold uppercase tracking-wide text-slate-300">Peso objetivo (kg)
                    <input type="number" min="0" step="0.5" placeholder="Opcional" aria-label="Peso objetivo en kilogramos, opcional" value={pesoKg} onChange={(e) => setPesoKg(e.target.value)} className="mt-1 w-full bg-slate-950 ring-1 ring-white/10 rounded-xl px-3 py-3 text-base text-white placeholder:text-slate-400" />
                  </label>
                </div>
                <input type="text" placeholder="Nota técnica (opcional)" aria-label="Nota técnica, opcional" value={notasTecnicas} onChange={(e) => setNotasTecnicas(e.target.value)} className="w-full bg-slate-950 ring-1 ring-white/10 rounded-2xl px-4 py-3 text-base text-white placeholder:text-slate-400" />
                {!planEditandoId && modoRutinaMultiple && (
                  <>
                    <button
                      type="button"
                      onClick={agregarEjercicioPendiente}
                      disabled={!alumnoSeleccionado || guardandoRutina}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500/10 px-4 py-3 text-sm font-bold text-cyan-300 ring-1 ring-cyan-500/30 hover:bg-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Plus className="h-4 w-4" /> Agregar ejercicio sin asignarlo todavía
                    </button>
                    {ejerciciosPendientes.length > 0 && (
                      <div className="space-y-2 rounded-2xl bg-slate-950/70 p-3 ring-1 ring-white/10">
                        <p className="text-sm font-bold text-white">Rutina en preparación ({ejerciciosPendientes.length})</p>
                        <ol className="space-y-2">
                          {ejerciciosPendientes.map((item, index) => (
                            <li key={item.borradorId} className="flex items-start justify-between gap-3 rounded-xl bg-white/5 p-3">
                              <div className="min-w-0">
                                <p className="text-sm font-bold text-cyan-200">{index + 1}. {item.ejercicio}</p>
                                <p className="mt-1 text-xs text-slate-300">
                                  {item.series} × {item.repeticiones_min}-{item.repeticiones_max} reps • RPE {item.rpe_objetivo}
                                  {' • '}{item.peso_objetivo_kg === null ? 'Peso libre' : `${item.peso_objetivo_kg} kg`}
                                  {' • '}{formatFechaBonita(item.fecha)}
                                </p>
                                {item.notas_tecnicas && <p className="mt-1 text-xs text-slate-400">{item.notas_tecnicas}</p>}
                              </div>
                              <button
                                type="button"
                                onClick={() => setEjerciciosPendientes((actuales) => actuales.filter((pendiente) => pendiente.borradorId !== item.borradorId))}
                                aria-label={`Quitar ${item.ejercicio} de la rutina`}
                                className="shrink-0 rounded-lg px-2 py-1 text-xs font-bold text-rose-300 hover:bg-rose-500/10"
                              >
                                Quitar
                              </button>
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}
                  </>
                )}
                <div className="flex gap-2">
                  <button type="submit" disabled={guardandoRutina} className={`flex-1 bg-gradient-to-r ${temaActual.gradient} text-slate-950 font-black py-3.5 rounded-2xl text-sm active:scale-[0.98] transition-all shadow-lg disabled:cursor-wait disabled:opacity-60`}>
                    {planEditandoId
                      ? 'Guardar cambios'
                      : guardandoRutina
                        ? 'Asignando rutina...'
                        : modoRutinaMultiple
                          ? `Asignar rutina (${ejerciciosPendientes.length + (ejercicio.trim() ? 1 : 0)} ejercicios)`
                          : 'Asignar entrenamiento'}
                  </button>
                  {planEditandoId && (
                    <button type="button" onClick={limpiarFormularioEntrenamiento} className="px-4 bg-slate-800 text-white font-bold rounded-2xl text-xs">
                      Cancelar
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>

          <div className="space-y-4">
            {historialAlumno.length > 0 && <ProgressChart records={historialAlumno} tema={temaActual} />}
            <div className="bg-[#121820]/85 backdrop-blur-xl ring-1 ring-white/[0.08] border-t border-white/[0.10] rounded-3xl p-5 sm:p-6 shadow-xl">
              <h2 className="text-base font-black mb-3 text-white">Entrenamientos asignados</h2>
              {!alumnoSeleccionado ? (
                <p className="text-xs text-slate-400">Selecciona un alumno para revisar sus entrenamientos.</p>
              ) : entrenamientosAlumno.length === 0 ? (
                <p className="text-xs text-slate-400">Aún no hay entrenamientos asignados a este alumno.</p>
              ) : (
                <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                  {entrenamientosAlumno.map((plan) => {
                    const realizado = historialAlumno.some((registro) => registro.entrenamiento_asignado_id === plan.id);
                    return (
                      <div key={plan.id} className="bg-[#090d12]/90 ring-1 ring-white/[0.07] rounded-2xl p-3.5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className={`text-sm font-black ${temaActual.textPrimary}`}>{plan.ejercicio}</p>
                            <p className="text-[11px] text-slate-400">{plan.fecha} • {plan.series} × {plan.repeticiones_min || plan.repeticiones}{(plan.repeticiones_max || plan.repeticiones) !== (plan.repeticiones_min || plan.repeticiones) ? `–${plan.repeticiones_max}` : ''} reps</p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-xs font-bold text-white">{plan.peso_objetivo_kg == null ? 'Peso libre' : `${plan.peso_objetivo_kg} kg`}</p>
                            <p className={`text-[10px] font-bold mt-1 ${realizado ? 'text-emerald-300' : 'text-amber-300'}`}>{realizado ? 'Resultado recibido' : 'Pendiente'}</p>
                            {!realizado && (
                              <div className="flex items-center justify-end gap-2 mt-2">
                                <button
                                  type="button"
                                  onClick={() => iniciarEdicionEntrenamiento(plan)}
                                  className="inline-flex items-center gap-1 text-[10px] font-bold text-cyan-300 hover:text-cyan-200"
                                >
                                  <Pencil className="w-3 h-3" /> Editar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => eliminarEntrenamientoAsignado(plan)}
                                  className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-400 hover:text-rose-300"
                                >
                                  <Trash className="w-3 h-3" /> Eliminar
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                        {plan.notas_tecnicas && <p className="text-[11px] text-slate-300 mt-2">{plan.notas_tecnicas}</p>}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            <div className="bg-[#121820]/85 backdrop-blur-xl ring-1 ring-white/[0.08] border-t border-white/[0.10] rounded-3xl p-5 sm:p-6 shadow-xl">
              <h2 className="text-base font-black mb-3 text-white">Valoraciones de clases</h2>
              {!alumnoSeleccionado ? (
                <p className="text-xs text-slate-400">Selecciona un alumno para revisar sus valoraciones.</p>
              ) : resenasAlumno.length === 0 ? (
                <p className="text-xs text-slate-400">Este alumno todavía no ha enviado valoraciones.</p>
              ) : (
                <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                  {resenasAlumno.map((resena, index) => {
                    const autorResena = alumnos.find((alumno) => alumno.id === resena.alumno_id);
                    return (
                      <div key={`${resena.reserva_id || 'resena'}-${index}`} className="bg-[#090d12]/90 ring-1 ring-white/[0.07] rounded-2xl p-3.5">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-1" aria-label={`${resena.estrellas} de 5 estrellas`}>
                            {[1, 2, 3, 4, 5].map((estrella) => (
                              <Star key={estrella} className={`w-4 h-4 ${estrella <= resena.estrellas ? 'text-amber-400 fill-amber-400' : 'text-slate-700'}`} />
                            ))}
                          </div>
                          <p className="text-[11px] text-slate-400">
                            {resena.reserva?.disponibilidad?.fecha
                              ? `${formatFechaBonita(resena.reserva.disponibilidad.fecha)} • ${resena.reserva.disponibilidad.hora_inicio?.slice(0, 5) || ''}`
                              : 'Clase finalizada'}
                          </p>
                        </div>
                        <p className="mt-2 text-[11px] font-semibold text-cyan-200">
                          Feedback de: {autorResena?.nombre || autorResena?.email || 'Alumno'}
                        </p>
                        <p className="text-xs text-slate-300 mt-1">{resena.comentario || 'Sin comentario.'}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            <div className="bg-[#121820]/85 backdrop-blur-xl ring-1 ring-white/[0.08] border-t border-white/[0.10] rounded-3xl p-5 sm:p-6 shadow-xl">
              <h2 className="text-base font-black mb-3 text-white">Resultados reales del atleta</h2>
              {!alumnoSeleccionado ? (
                <p className="text-xs text-slate-400">Selecciona un alumno arriba para ver su gráfico y registros automáticamente.</p>
              ) : historialAlumno.length === 0 ? (
                <p className="text-xs text-slate-400">Este alumno aún no ha registrado resultados.</p>
              ) : (
                <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                  {historialAlumno.map((h) => (
                    <div key={h.id} className="bg-[#090d12]/90 ring-1 ring-white/[0.07] rounded-2xl p-3.5 space-y-1.5">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className={`text-sm font-black ${temaActual.textPrimary}`}>{h.ejercicio}</p>
                          <p className="text-[11px] text-slate-400">{h.fecha} • {h.series}x{h.repeticiones}</p>
                        </div>
                        <span className="text-base font-black text-white">{h.peso_kg} kg</span>
                      </div>
                      {h.feedback_alumno && (
                        <div className="bg-cyan-500/10 ring-1 ring-cyan-500/20 rounded-xl px-3 py-1.5 text-[11px] text-cyan-300">
                          💬 Alumno: "{h.feedback_alumno}"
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

      {activeTab === 'notas' && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="bg-[#121820]/85 backdrop-blur-xl ring-1 ring-white/[0.08] border-t border-white/[0.10] rounded-3xl p-5 sm:p-6 space-y-4 shadow-xl">
            <h2 className="text-lg font-black text-white">Enviar Comunicado</h2>
            <form onSubmit={publicarComunicado} className="space-y-3.5">
              <select value={destinatarioNota} onChange={(e) => setDestinatarioNota(e.target.value)} className="w-full bg-slate-950 ring-1 ring-white/10 rounded-2xl px-4 py-3 text-sm text-white">
                <option value="global" className="bg-slate-950 text-white">📢 Todos los alumnos</option>
                {alumnos.map((a) => <option key={a.id} value={a.id} className="bg-slate-950 text-white">👤 {a.nombre}</option>)}
              </select>
              <input type="text" required placeholder="Título del aviso" value={tituloNota} onChange={(e) => setTituloNota(e.target.value)} className="w-full bg-slate-950 ring-1 ring-white/10 rounded-2xl px-4 py-3 text-sm text-white" />
              <textarea rows="4" required placeholder="Mensaje..." value={contenidoNota} onChange={(e) => setContenidoNota(e.target.value)} className="w-full bg-slate-950 ring-1 ring-white/10 rounded-2xl px-4 py-3 text-sm text-white" />
              <button type="submit" className={`w-full bg-gradient-to-r ${temaActual.gradient} text-slate-950 font-black py-3.5 rounded-2xl active:scale-95 transition-all shadow-lg`}>Enviar Aviso</button>
            </form>
          </div>
          <div className="bg-[#121820]/85 backdrop-blur-xl ring-1 ring-white/[0.08] border-t border-white/[0.10] rounded-3xl p-5 sm:p-6 space-y-3 shadow-xl">
            <h2 className="text-lg font-black text-white">Avisos Enviados</h2>
            {cargandoCoach ? (
              <SkeletonList rows={2} label="Cargando avisos…" />
            ) : comunicados.length === 0 ? (
              <EmptyState icon={Send} title="Aún no has enviado avisos" description="Los comunicados que publiques aparecerán aquí." />
            ) : comunicados.map((c) => (
              <div key={c.id} className="bg-[#090d12]/90 ring-1 ring-white/[0.07] rounded-2xl p-4 flex justify-between">
                <div><h3 className="font-black text-white text-sm">{c.titulo}</h3><p className="text-xs text-slate-300 mt-1 leading-relaxed">{c.contenido}</p></div>
                <button onClick={() => eliminarComunicado(c.id)} className="text-slate-500 hover:text-rose-400"><Trash className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}
        </div>
      </div>

      <section className="bg-gradient-to-r from-lime-950/45 via-slate-900/80 to-slate-900/70 ring-1 ring-lime-300/20 rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="p-3 bg-lime-300/10 rounded-2xl text-lime-300 shrink-0"><Calendar className="w-6 h-6" /></div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-black text-white">Próxima clase</h2>
              {proximaReservaEnCurso && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-emerald-300 ring-1 ring-emerald-400/30">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                  En curso
                </span>
              )}
            </div>
            {proximaReservaCoach ? (
              <>
                <p className="text-sm sm:text-base font-bold text-lime-100 mt-1">
                  {proximaReservaCoach.profiles?.nombre || 'Alumno'}
                  {' · '}
                  {formatFechaBonita(proximaReservaCoach.disponibilidad?.fecha)}
                  {' · '}
                  {proximaReservaCoach.disponibilidad?.hora_inicio?.slice(0, 5)}
                </p>
                <p className="text-sm text-slate-300 mt-1">
                  {proximaReservaCoach.disponibilidad?.modalidad || 'Presencial'}
                  {proximaReservaCoach.disponibilidad?.ubicacion ? ` · ${proximaReservaCoach.disponibilidad.ubicacion}` : ''}
                </p>
              </>
            ) : (
              <p className="text-sm text-slate-300 mt-1">No hay clases futuras. Puedes agendar una clase o publicar horarios.</p>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={irAAgenda}
            className="px-4 py-2.5 rounded-xl bg-white/5 ring-1 ring-white/15 text-sm font-bold text-white hover:bg-white/10"
          >
            Ver agenda
          </button>
          {!proximaReservaCoach && (
            <button
              type="button"
              onClick={irAHorarios}
              className={`px-4 py-2.5 rounded-xl bg-gradient-to-r ${temaActual.gradient} text-sm font-black text-slate-950`}
            >
              Agendar clase
            </button>
          )}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2" aria-label="Pendientes de gestión">
        <div className="bg-[#121820]/85 ring-1 ring-white/[0.08] border-t border-white/[0.10] rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-300"><MessageSquarePlus className="w-5 h-5" /></div>
              <div>
                <h3 className="text-base font-black text-white">Feedback pendiente</h3>
                <p className="text-sm text-slate-300 mt-1">Clases finalizadas sin valoración del alumno.</p>
              </div>
            </div>
            <span className="text-xl font-black text-amber-200">
              {Array.isArray(resenasReservasIds) ? clasesFeedbackPendiente.length : '—'}
            </span>
          </div>
          {clasesFeedbackPendiente.length > 0 ? (
            <ul className="space-y-2">
              {clasesFeedbackPendiente.slice(0, 2).map((reserva) => (
                <li key={reserva.id} className="flex justify-between gap-3 text-sm">
                  <span className="font-semibold text-slate-100 truncate">{reserva.profiles?.nombre || 'Alumno'}</span>
                  <span className="text-slate-300 whitespace-nowrap">{formatFechaBonita(reserva.disponibilidad?.fecha)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-400">
              {errorResenasAgenda ? 'No se pudo cargar el estado de las valoraciones.' : 'No hay clases con feedback pendiente.'}
            </p>
          )}
          <button
            type="button"
            disabled={!Array.isArray(resenasReservasIds) || clasesFeedbackPendiente.length === 0}
            onClick={() => {
              setFiltroAgenda('finalizadas');
              setFiltroFeedbackAgenda('pendientes');
              setAgendaVista('lista');
              irAAgenda();
            }}
            className="w-full px-3.5 py-2.5 rounded-xl bg-amber-500/10 ring-1 ring-amber-400/25 text-sm font-bold text-amber-200 hover:bg-amber-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Revisar clases pendientes
          </button>
        </div>

        <div className="bg-[#121820]/85 ring-1 ring-white/[0.08] border-t border-white/[0.10] rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-300"><Dumbbell className="w-5 h-5" /></div>
              <div>
                <h3 className="text-base font-black text-white">Alumnos sin planificación</h3>
                <p className="text-sm text-slate-300 mt-1">Alumnos que aún no tienen entrenamientos asignados.</p>
              </div>
            </div>
            <span className="text-xl font-black text-cyan-200">
              {Array.isArray(alumnosConPlanIds) ? alumnosSinPlan.length : '—'}
            </span>
          </div>
          {alumnosSinPlan.length > 0 ? (
            <ul className="space-y-2">
              {alumnosSinPlan.slice(0, 2).map((alumno) => (
                <li key={alumno.id} className="text-sm font-semibold text-slate-100 truncate">{alumno.nombre || 'Alumno'}</li>
              ))}
              {alumnosSinPlan.length > 2 && (
                <li className="text-xs text-slate-400">y {alumnosSinPlan.length - 2} más</li>
              )}
            </ul>
          ) : (
            <p className="text-sm text-slate-400">
              {errorPlanesAgenda ? 'No se pudo cargar el estado de los entrenamientos.' : 'Todos los alumnos tienen un plan asignado.'}
            </p>
          )}
          <button
            type="button"
            disabled={!Array.isArray(alumnosConPlanIds) || alumnosSinPlan.length === 0}
            onClick={() => {
              const alumno = alumnosSinPlan[0];
              limpiarFormularioEntrenamiento();
              setAlumnoSeleccionado(alumno.id);
              fetchHistorialAlumno(alumno.id);
              setActiveTab('cargas');
            }}
            className="w-full px-3.5 py-2.5 rounded-xl bg-cyan-500/10 ring-1 ring-cyan-400/25 text-sm font-bold text-cyan-200 hover:bg-cyan-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Asignar entrenamiento
          </button>
        </div>
      </section>
    </div>
  );
}

// ----------------------------------------------------
// DASHBOARD DEL ALUMNO (Con temporizador y clases asignadas)
// ----------------------------------------------------
function StudentDashboard({ session, profile, notify }) {
  const [activeTab, setActiveTab] = useState('mis-reservas');
  const [misReservas, setMisReservas] = useState([]);
  const [miHistorial, setMiHistorial] = useState([]);
  const [misEntrenamientos, setMisEntrenamientos] = useState([]);
  const [misNotas, setMisNotas] = useState([]);

  // Estados para Modal de Reseñas Antifraude
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reservaParaResena, setReservaParaResena] = useState(null);
  const [resenasEnviadas, setResenasEnviadas] = useState([]);
  const [resenasClases, setResenasClases] = useState([]);
  const [claseHistorialSeleccionada, setClaseHistorialSeleccionada] = useState(null);
  const [datosFeedbackCargados, setDatosFeedbackCargados] = useState(false);
  const [cargandoDatos, setCargandoDatos] = useState(true);
  const intentosAvisoFeedbackRef = useRef(new Map());

  // Estado para el Temporizador en Vivo (Countdown)
  const [tiempoRestante, setTiempoRestante] = useState(null);
  const [fechaActual, setFechaActual] = useState(() => new Date());

  const temaActual = TEMAS[profile?.tema_color] || TEMAS.emerald;

  const [editandoFeedbackId, setEditandoFeedbackId] = useState(null);
  const [textoFeedback, setTextoFeedback] = useState('');
  const [planACompletar, setPlanACompletar] = useState(null);
  const [guardandoResultado, setGuardandoResultado] = useState(false);

  const fetchStudentData = useCallback(async () => {
    const [reservasResponse, resenasResponse] = await Promise.all([
      supabase.from('reservas').select('*, disponibilidad(*)').eq('alumno_id', session.user.id).order('created_at', { ascending: false }),
      supabase.from('resenas_clases').select('reserva_id, estrellas, comentario').eq('alumno_id', session.user.id)
    ]);
    if (reservasResponse.error) appAlert('No se pudieron cargar tus clases: ' + reservasResponse.error.message);
    else setMisReservas(reservasResponse.data || []);
    if (resenasResponse.error) appAlert('No se pudieron cargar tus valoraciones: ' + resenasResponse.error.message);
    else {
      const resenas = resenasResponse.data || [];
      setResenasEnviadas(resenas.map((resena) => resena.reserva_id));
      setResenasClases(resenas);
    }
    setDatosFeedbackCargados(!reservasResponse.error && !resenasResponse.error);

    const { data: hist, error: errorHistorial } = await supabase.from('historial_cargas').select('*').eq('alumno_id', session.user.id).eq('origen', 'alumno').order('fecha', { ascending: false });
    if (errorHistorial) appAlert('No se pudo cargar tu historial real: ' + errorHistorial.message);
    else setMiHistorial(hist || []);

    const { data: entrenamientos, error: errorEntrenamientos } = await supabase
      .from('entrenamientos_asignados')
      .select('*')
      .eq('alumno_id', session.user.id)
      .order('fecha', { ascending: true });
    if (errorEntrenamientos) appAlert('No se pudieron cargar tus entrenamientos. Revisa que la migración de base de datos esté aplicada: ' + errorEntrenamientos.message);
    else setMisEntrenamientos(entrenamientos || []);

    const { data: notas } = await supabase.from('comunicados').select('*').order('created_at', { ascending: false });
    if (notas) setMisNotas(notas);
    setCargandoDatos(false);

  }, [session.user.id]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) fetchStudentData();
    });
    return () => { active = false; };
  }, [fetchStudentData]);

  useEffect(() => {
    const interval = setInterval(() => setFechaActual(new Date()), 30000);
    return () => clearInterval(interval);
  }, []);

  // Efecto para calcular el temporizador en tiempo real de la próxima clase
  useEffect(() => {
    if (misReservas.length === 0) return;

    const actualizarTimer = () => {
      const ahora = new Date();
      const proxima = misReservas
        .map(r => {
          const f = r.disponibilidad?.fecha;
          const h = r.disponibilidad?.hora_inicio || '00:00';
          const datetimeIni = new Date(`${f}T${h}:00`);
          return { ...r, datetimeIni };
        })
        .filter(r => r.datetimeIni >= ahora)
        .sort((a, b) => a.datetimeIni - b.datetimeIni)[0];

      if (!proxima) {
        setTiempoRestante(null);
        return;
      }

      const diffMs = proxima.datetimeIni - ahora;
      if (diffMs <= 0) {
        setTiempoRestante('¡Es hora de entrenar! 🚀');
        return;
      }

      const diffMins = Math.floor(diffMs / 60000);
      const horas = Math.floor(diffMins / 60);
      const mins = diffMins % 60;
      const segs = Math.floor((diffMs % 60000) / 1000);

      setTiempoRestante(`${horas > 0 ? `${horas}h ` : ''}${mins}m ${segs}s`);
    };

    actualizarTimer();
    const interval = setInterval(actualizarTimer, 1000);
    return () => clearInterval(interval);
  }, [misReservas]);

  const cancelarMiReserva = async (id) => {
    const reservaObj = misReservas.find((r) => r.id === id);
    const inicioClase = fechaHoraClase(reservaObj?.disponibilidad?.fecha, reservaObj?.disponibilidad?.hora_inicio);
    const finClase = fechaHoraClase(reservaObj?.disponibilidad?.fecha, reservaObj?.disponibilidad?.hora_fin);
    const ahora = new Date();
    if (inicioClase && finClase && inicioClase <= ahora && ahora < finClase) {
      appAlert('No se puede cancelar una clase mientras está en curso.');
      return;
    }
    if (!confirm('¿Cancelar asistencia?')) return;

    const fechaClase = reservaObj?.disponibilidad?.fecha;
    const horaClase = reservaObj?.disponibilidad?.hora_inicio?.slice(0, 5);
    const correoAlumno = profile?.email || session.user.email;
    const nombreAlumno = profile?.nombre || 'Alumno';

    const { error } = await supabase.from('reservas').delete().eq('id', id);
    if (error) {
      appAlert(error.message);
      return;
    }

    const { data: coach, error: errorCoach } = await supabase
      .from('profiles')
      .select('email')
      .eq('rol', 'coach')
      .limit(1)
      .maybeSingle();
    const emailsNoEnviados = await notificarAgenda(
      [correoAlumno, coach?.email],
      {
        subject: 'Reserva cancelada • CC Athletics',
        titulo: `${nombreAlumno} canceló su asistencia`,
        cuerpoHtml: `
          <p>👤 <b>Alumno:</b> ${escapeHtml(nombreAlumno)}<br/>
          📅 <b>Fecha:</b> ${escapeHtml(formatFechaBonita(fechaClase))}<br/>
          🕒 <b>Horario:</b> ${escapeHtml(horaClase || '')}</p>
        `,
        esAlerta: true
      }
    );
    if (errorCoach || emailsNoEnviados.length) {
      appAlert(`La reserva se canceló, pero no se pudo confirmar el envío de todos los correos${errorCoach ? `: ${errorCoach.message}` : `: ${emailsNoEnviados.join(', ')}`}.`);
    } else {
      notify('Reserva cancelada y correos de aviso enviados');
    }
    fetchStudentData();
  };

  const guardarFeedbackAlumno = async (cargaId) => {
    const { error } = await supabase.from('historial_cargas').update({ feedback_alumno: textoFeedback.trim() || null }).eq('id', cargaId);
    if (error) appAlert(error.message);
    else { notify('💬 Sensación enviada'); setEditandoFeedbackId(null); setTextoFeedback(''); fetchStudentData(); }
  };

  const guardarResultadoEntrenamiento = async (e, resultado) => {
    e.preventDefault();
    if (!planACompletar || guardandoResultado) return;
    setGuardandoResultado(true);
    const { error } = await supabase.from('historial_cargas').insert([{
      alumno_id: session.user.id,
      entrenamiento_asignado_id: planACompletar.id,
      origen: 'alumno',
      ejercicio: planACompletar.ejercicio,
      fecha: fechaLocalString(),
      series: parseInt(resultado.series, 10),
      repeticiones: parseInt(resultado.repeticiones, 10),
      peso_kg: parseFloat(resultado.pesoKg),
      rpe: parseInt(resultado.rpe, 10),
      notas_tecnicas: planACompletar.notas_tecnicas,
      feedback_alumno: resultado.sensacion.trim() || null
    }]);

    if (error) {
      appAlert(error.code === '23505'
        ? 'Este entrenamiento ya tiene un resultado registrado.'
        : 'No se pudo guardar el resultado: ' + error.message);
    } else {
      notify('💪 Resultado real guardado en tu progreso');
      setPlanACompletar(null);
      await fetchStudentData();
    }
    setGuardandoResultado(false);
  };

  // CÁLCULO ESTRICTO DE CLASES REALIZADAS DEL MES (Solo cuenta si la fecha/hora de fin ya pasó)
  const clasesDelMes = useMemo(() => {
    const ahora = fechaActual;
    const currentYear = ahora.getFullYear();
    const currentMonth = ahora.getMonth();

    return misReservas.filter(r => {
      if (r.standby) return false;
      if (!r.disponibilidad?.fecha) return false;
      const fechaClase = r.disponibilidad.fecha;
      const horaFin = r.disponibilidad.hora_fin || '23:59';
      const datetimeFin = fechaHoraClase(fechaClase, horaFin);

      const [y, m] = fechaClase.split('-').map(Number);
      const esDelMes = y === currentYear && (m - 1) === currentMonth;
      const yaFinalizo = datetimeFin !== null && ahora >= datetimeFin;

      return esDelMes && yaFinalizo;
    }).length;
  }, [misReservas, fechaActual]);

  const reservasProximas = misReservas
    .filter((r) => {
      if (r.standby) return false;
      const fin = fechaHoraClase(r.disponibilidad?.fecha, r.disponibilidad?.hora_fin);
      return fin !== null && fin > fechaActual;
    })
    .sort((a, b) => {
      const inicioA = fechaHoraClase(a.disponibilidad?.fecha, a.disponibilidad?.hora_inicio);
      const inicioB = fechaHoraClase(b.disponibilidad?.fecha, b.disponibilidad?.hora_inicio);
      return inicioA - inicioB;
    });
  const reservasFinalizadas = useMemo(() => misReservas
    .filter((r) => {
      if (r.standby) return false;
      const fin = fechaHoraClase(r.disponibilidad?.fecha, r.disponibilidad?.hora_fin);
      return fin !== null && fin <= fechaActual;
    })
    .sort((a, b) => {
      const inicioA = fechaHoraClase(a.disponibilidad?.fecha, a.disponibilidad?.hora_inicio);
      const inicioB = fechaHoraClase(b.disponibilidad?.fecha, b.disponibilidad?.hora_inicio);
      return inicioB - inicioA;
    }), [misReservas, fechaActual]);
  const clasesPendientesFeedback = useMemo(() => {
    const limiteAntiguedad = fechaActual.getTime() - (24 * 60 * 60 * 1000);
    return reservasFinalizadas.filter((reserva) => {
      if (resenasEnviadas.includes(reserva.id)) return false;
      const finClase = fechaHoraClase(reserva.disponibilidad?.fecha, reserva.disponibilidad?.hora_fin);
      return finClase !== null && finClase.getTime() >= limiteAntiguedad;
    });
  }, [reservasFinalizadas, resenasEnviadas, fechaActual]);
  const proximaClase = reservasProximas[0] || null;
  const reservasStandby = misReservas.filter((r) => r.standby);

  useEffect(() => {
    const correoAlumno = profile?.email || session.user.email;
    if (!datosFeedbackCargados || !correoAlumno || clasesPendientesFeedback.length === 0) return;

    const ahoraMs = Date.now();
    const esperaReintentoMs = 15 * 60 * 1000;
    const clasesParaNotificar = [];

    for (const reserva of clasesPendientesFeedback) {
      const clave = `coach-fit-feedback-email:${session.user.id}:${reserva.id}`;
      const intentoEnMemoria = intentosAvisoFeedbackRef.current.get(clave);
      if (intentoEnMemoria === 'enviado' ||
        (typeof intentoEnMemoria === 'number' && ahoraMs - intentoEnMemoria < esperaReintentoMs)) {
        continue;
      }

      try {
        const intentoGuardado = localStorage.getItem(clave);
        if (intentoGuardado === 'enviado') {
          intentosAvisoFeedbackRef.current.set(clave, 'enviado');
          continue;
        }
        if (intentoGuardado && ahoraMs - Number(intentoGuardado) < esperaReintentoMs) continue;
        localStorage.setItem(clave, String(ahoraMs));
      } catch (error) {
        console.error('No se pudo guardar el estado del aviso de feedback:', error);
      }

      intentosAvisoFeedbackRef.current.set(clave, ahoraMs);
      clasesParaNotificar.push({ reserva, clave });
    }

    if (clasesParaNotificar.length === 0) return;

    const listaClasesHtml = clasesParaNotificar.map(({ reserva }) => {
      const disponibilidad = reserva.disponibilidad || {};
      return `<li style="margin-bottom:12px;"><b>${escapeHtml(formatFechaBonita(disponibilidad.fecha))}</b><br/>
        ${escapeHtml(disponibilidad.hora_inicio?.slice(0, 5) || '')} - ${escapeHtml(disponibilidad.hora_fin?.slice(0, 5) || '')}
        • ${escapeHtml(disponibilidad.ubicacion || 'Sin ubicación')} • ${escapeHtml(disponibilidad.modalidad || 'Presencial')}</li>`;
    }).join('');
    const cantidadClases = clasesParaNotificar.length;

    const enviarAvisoFeedback = async () => {
      const enviado = await enviarNotificacionCorreo({
        to: correoAlumno,
        subject: cantidadClases === 1 ? 'Cuéntanos cómo estuvo tu clase • CC Athletics' : 'Tienes clases para valorar • CC Athletics',
        titulo: cantidadClases === 1 ? 'Tu clase ya finalizó' : 'Tus clases ya finalizaron',
        cuerpoHtml: `<p>Hola ${escapeHtml(profile?.nombre?.split(' ')[0] || 'alumno')}, queremos conocer tu experiencia.</p>
          <p>Cuando puedas, deja tu feedback para ${cantidadClases === 1 ? 'esta clase' : 'estas clases'}:</p>
          <ol>${listaClasesHtml}</ol>
          <p>Entra a la app, abre <b>Mis Clases → Clases finalizadas</b> y selecciona <b>Dejar valoración</b>.</p>`
      });

      if (enviado) {
        for (const { clave } of clasesParaNotificar) {
          intentosAvisoFeedbackRef.current.set(clave, 'enviado');
          try {
            localStorage.setItem(clave, 'enviado');
          } catch (error) {
            console.error('No se pudo guardar que el aviso de feedback fue enviado:', error);
          }
        }
        notify('Te enviamos un correo para que dejes feedback de tu clase.');
      } else {
        notify('No se pudo enviar el recordatorio por correo. Puedes dejar tu valoración desde Mis Clases.', 'warning');
      }
    };

    enviarAvisoFeedback();
  }, [
    clasesPendientesFeedback,
    datosFeedbackCargados,
    notify,
    profile?.email,
    profile?.nombre,
    session.user.email,
    session.user.id
  ]);

  const mensajeCampanita = (() => {
    if (!proximaClase || !proximaClase.disponibilidad?.fecha) {
      return reservasStandby.length > 0
        ? 'Tienes una clase en standby: tu coach te avisará la nueva fecha.'
        : 'No tienes clases agendadas por tu coach.';
    }

    const hoyStr = fechaLocalString();
    const fechaClase = proximaClase.disponibilidad.fecha;
    const horaInicio = proximaClase.disponibilidad.hora_inicio?.slice(0, 5) || '';

    if (fechaClase === hoyStr) {
      return `¡Hoy es el entrenamiento a las ${horaInicio}!`;
    } else {
      return `Próxima sesión: ${formatFechaBonita(fechaClase)} a las ${horaInicio}`;
    }
  })();

  const entrenamientosPendientes = misEntrenamientos.filter(
    (plan) => !miHistorial.some((registro) => registro.entrenamiento_asignado_id === plan.id)
  ).length;

  const tabs = [
    { id: 'mis-reservas', label: 'Mis Clases', icon: CheckCircle2, badge: reservasProximas.length },
    { id: 'progreso', label: 'Progreso', icon: TrendingUp, badge: entrenamientosPendientes },
    { id: 'coach', label: 'Tu coach', icon: UserCheck },
    { id: 'notas', label: 'Avisos', icon: Bell, badge: misNotas.length }
  ];

  return (
    <div className="space-y-6">
      <ReviewModal
        isOpen={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        reserva={reservaParaResena}
        tema={temaActual}
        notify={notify}
        onSubmitted={(reservaId, valoracion) => {
          setResenasEnviadas((prev) => [...new Set([...prev, reservaId])]);
          setResenasClases((prev) => [
            ...prev.filter((resena) => resena.reserva_id !== reservaId),
            { reserva_id: reservaId, ...valoracion }
          ]);
        }}
      />
      <StudentClassHistoryModal
        reserva={claseHistorialSeleccionada}
        valoracion={resenasClases.find((resena) => resena.reserva_id === claseHistorialSeleccionada?.id)}
        onClose={() => setClaseHistorialSeleccionada(null)}
      />
      {planACompletar && (
        <WorkoutResultModal
          key={planACompletar.id}
          plan={planACompletar}
          onClose={() => setPlanACompletar(null)}
          onSubmit={guardarResultadoEntrenamiento}
          tema={temaActual}
          guardando={guardandoResultado}
        />
      )}

      {/* HERO DEL ALUMNO: TEMPORIZADOR Y RECORDATORIOS */}
      <section
        className={`relative overflow-hidden rounded-[2rem] bg-[#101713] p-6 shadow-2xl shadow-black/25 ring-1 ${temaActual.ring} sm:p-8`}
        style={{
          backgroundImage: 'radial-gradient(circle at 88% 8%, rgba(163,230,53,.17), transparent 30%), radial-gradient(circle at 5% 100%, rgba(249,115,22,.1), transparent 35%), linear-gradient(145deg, #121a16, #080c0a 70%)'
        }}
      >
        <div aria-hidden="true" className="pointer-events-none absolute -right-10 -bottom-16 rotate-[-18deg] text-lime-300/[0.06]">
          <Dumbbell className="h-56 w-56 sm:h-72 sm:w-72" strokeWidth={1.2} />
        </div>
        <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="space-y-2">
            <div className={`inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/25 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.2em] ${temaActual.textPrimary} sm:text-xs`}>
              <Flame className="w-4 h-4" /> CC ATHLETICS • ALUMNO
            </div>
            <h2 className="text-3xl font-black tracking-tight text-white sm:text-4xl">¡Hola, {profile?.nombre?.split(' ')[0] || 'Alumno'}!</h2>
            <p className={`text-sm ${temaActual.textPrimary} font-bold flex items-center gap-2`}>
              <Bell className="w-4 h-4 animate-bounce shrink-0" />
              <span>{mensajeCampanita}</span>
            </p>
            {tiempoRestante && (
              <div className="inline-flex items-center gap-3 bg-amber-500/15 ring-1 ring-amber-500/30 px-4 py-2.5 rounded-2xl mt-1">
                <Timer className="w-5 h-5 text-amber-400 animate-pulse" />
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-amber-200/80">Próxima clase en</p>
                  <p role="timer" className="text-xl sm:text-2xl font-black text-amber-300 tabular-nums leading-tight">{tiempoRestante}</p>
                </div>
              </div>
            )}
            {reservasStandby.length > 0 && (
              <div>
                <button
                  type="button"
                  onClick={() => setActiveTab('mis-reservas')}
                  className="mt-2 inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-2xl bg-amber-500/15 ring-1 ring-amber-400/40 text-amber-200 text-xs font-black active:scale-95 transition-all"
                >
                  <Timer className="w-4 h-4" />
                  {reservasStandby.length === 1 ? 'Tienes 1 clase por reprogramar' : `Tienes ${reservasStandby.length} clases por reprogramar`}
                </button>
              </div>
            )}
            {entrenamientosPendientes > 0 && (
              <div>
                <button
                  type="button"
                  onClick={() => setActiveTab('progreso')}
                  className={`mt-2 inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-2xl bg-gradient-to-r ${temaActual.gradient} text-slate-950 text-xs font-black shadow-lg active:scale-95 transition-all`}
                >
                  <Dumbbell className="w-4 h-4" />
                  Registrar entrenamiento pendiente ({entrenamientosPendientes})
                </button>
              </div>
            )}
          </div>

          <div className="grid shrink-0 grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-center backdrop-blur-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-300">Clases agendadas</p>
              <p className="text-xl font-black text-white mt-0.5 tabular-nums">{reservasProximas.length}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-center backdrop-blur-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center justify-center gap-1"><Award className="w-3.5 h-3.5 text-amber-400" /> Clases del mes</p>
              <p className={`text-xl font-black tabular-nums ${temaActual.textPrimary} mt-0.5`}>{clasesDelMes}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="hidden sm:grid grid-cols-4 gap-2 rounded-2xl bg-[#0b100d]/90 p-2 shadow-xl ring-1 ring-lime-300/10 backdrop-blur-xl">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`py-3 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all active:scale-95 ${
                active
                  ? `bg-gradient-to-r ${temaActual.gradient} text-slate-950 shadow-lg shadow-lime-500/10`
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{t.label}</span>
              {t.badge > 0 && <span className={`min-w-5 rounded-full px-1.5 py-0.5 text-[10px] font-black ${active ? 'bg-black/10 text-slate-950' : 'bg-white/10 text-slate-200'}`}>{t.badge}</span>}
            </button>
          );
        })}
      </div>

      <nav aria-label="Navegación principal del alumno" className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-4 gap-1 border-t border-lime-300/15 bg-[#080c0a]/95 px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-[0_-12px_30px_rgba(0,0,0,0.3)] backdrop-blur-2xl sm:hidden">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center min-h-[56px] rounded-2xl py-2 transition-all active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-300 ${
                active ? `bg-gradient-to-r ${temaActual.gradient} text-slate-950 shadow-lg` : 'text-slate-300'
              }`}
            >
              <span className="relative mb-1">
                <Icon className="h-5 w-5" />
                {t.badge > 0 && <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-300 px-1 text-[9px] font-black text-slate-950">{t.badge}</span>}
              </span>
              <span className="text-[10px] font-bold">{t.id === 'reprogramar' ? 'Standby' : t.label}</span>
            </button>
          );
        })}
      </nav>

      {activeTab === 'mis-reservas' && (
        <div className="bg-[#121820]/85 backdrop-blur-xl ring-1 ring-white/[0.08] border-t border-white/[0.10] rounded-3xl p-5 sm:p-6 shadow-xl">
          <h3 className="text-lg font-black mb-4 text-white">Mis Clases</h3>
          {cargandoDatos ? (
            <SkeletonList rows={3} label="Cargando tus clases…" />
          ) : reservasProximas.length === 0 && reservasFinalizadas.length === 0 && reservasStandby.length === 0 ? (
            <EmptyState
              icon={Calendar}
              title="No tienes clases agendadas"
              description="Tu coach agenda tus clases. Aquí verás tus próximas sesiones apenas las programe."
            />
          ) : (
            <div className="space-y-6">
              {reservasStandby.length > 0 && (
                <section className="space-y-3" aria-label="Clases en standby">
                  <h4 className="text-sm font-black text-amber-300">En standby · pendientes de reprogramar ({reservasStandby.length})</h4>
                  {reservasStandby.map((r) => (
                    <div key={r.id} className="bg-amber-500/10 ring-1 ring-amber-500/30 rounded-2xl p-4 space-y-1.5">
                      <p className="font-black text-white capitalize text-base">{formatFechaBonita(r.disponibilidad?.fecha)} • {r.disponibilidad?.hora_inicio?.slice(0, 5)}</p>
                      <p className="text-xs font-bold text-amber-200">Tu coach definirá una nueva fecha y te avisará.</p>
                      {r.standby_motivo && <p className="text-sm text-slate-200"><span className="font-bold">Motivo:</span> {r.standby_motivo}</p>}
                      {r.standby_mensaje && <p className="text-sm text-slate-300 whitespace-pre-line break-words">{r.standby_mensaje}</p>}
                    </div>
                  ))}
                </section>
              )}
              <section className="space-y-3">
                <h4 className="text-sm font-black text-white">Próximas clases ({reservasProximas.length})</h4>
                {reservasProximas.length === 0 ? (
                  <p className="text-xs text-slate-400 bg-slate-950/60 rounded-xl p-4">No tienes clases próximas.</p>
                ) : reservasProximas.map((r) => (
                  <div key={r.id} className="bg-[#090d12]/90 ring-1 ring-white/[0.07] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="font-black text-white capitalize text-base">{formatFechaBonita(r.disponibilidad?.fecha)} • {r.disponibilidad?.hora_inicio?.slice(0, 5)}</p>
                      <p className="text-sm text-slate-300 mt-1">
                        📍 {r.disponibilidad?.ubicacion} [{r.disponibilidad?.modalidad || 'Presencial'}]
                        {r.disponibilidad?.ubicacion && (
                          <a
                            href={getGoogleMapsUrl(r.disponibilidad.ubicacion)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ml-2 font-bold text-cyan-300 hover:text-cyan-200"
                          >
                            Ver mapa
                          </a>
                        )}
                      </p>
                    </div>
                    <button onClick={() => cancelarMiReserva(r.id)} className="px-3.5 py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-sm font-bold rounded-xl ring-1 ring-rose-500/30 active:scale-95 transition-all">
                      Cancelar
                    </button>
                  </div>
                ))}
              </section>

              {reservasFinalizadas.length > 0 && (
                <section className="space-y-3 border-t border-white/10 pt-5">
                  <h4 className="text-sm font-black text-white">Clases finalizadas ({reservasFinalizadas.length})</h4>
                  {reservasFinalizadas.map((r) => {
                    const yaReseno = resenasEnviadas.includes(r.id);
                    return (
                      <div key={r.id} className="bg-[#090d12]/90 ring-1 ring-white/[0.07] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <p className="font-black text-white capitalize text-base">{formatFechaBonita(r.disponibilidad?.fecha)} • {r.disponibilidad?.hora_inicio?.slice(0, 5)}</p>
                          <p className="text-sm text-slate-300 mt-1">
                            📍 {r.disponibilidad?.ubicacion} [{r.disponibilidad?.modalidad || 'Presencial'}]
                            {r.disponibilidad?.ubicacion && (
                              <a
                                href={getGoogleMapsUrl(r.disponibilidad.ubicacion)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="ml-2 font-bold text-cyan-300 hover:text-cyan-200"
                              >
                                Ver mapa
                              </a>
                            )}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setClaseHistorialSeleccionada(r)}
                            className="px-3.5 py-2.5 rounded-xl bg-cyan-500/10 text-cyan-200 ring-1 ring-cyan-500/30 text-sm font-bold hover:bg-cyan-500/20"
                          >
                            Ver historial
                          </button>
                          {yaReseno ? (
                            <span className="px-3.5 py-2.5 text-emerald-200 text-sm font-bold rounded-xl bg-emerald-500/10 ring-1 ring-emerald-500/20">Valoración enviada</span>
                          ) : (
                            <button onClick={() => { setReservaParaResena(r); setReviewModalOpen(true); }} className="px-3.5 py-2.5 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 text-sm font-bold rounded-xl ring-1 ring-amber-500/30 flex items-center gap-2 active:scale-95 transition-all">
                              <Star className="w-3.5 h-3.5 fill-amber-300" /> Dejar valoración
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </section>
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === 'progreso' && (
        <div className="space-y-5">
          <section className="bg-[#121820]/85 backdrop-blur-xl ring-1 ring-white/[0.08] border-t border-white/[0.10] rounded-3xl p-5 sm:p-6 shadow-xl space-y-3">
            <div>
              <h3 className="text-lg font-black text-white">Entrenamientos indicados por tu coach</h3>
              <p className="text-xs text-slate-400 mt-1">Las cargas planificadas no cuentan como récord. Registra el resultado real al completar cada ejercicio.</p>
            </div>
            {cargandoDatos ? (
              <SkeletonList rows={2} label="Cargando tus entrenamientos…" />
            ) : misEntrenamientos.length === 0 ? (
              <EmptyState
                icon={Dumbbell}
                title="Aún no tienes entrenamientos asignados"
                description="Cuando tu coach te asigne una rutina aparecerá aquí para que registres tus resultados."
              />
            ) : (
              <div className="space-y-2.5">
                {misEntrenamientos.map((plan) => {
                  const completado = miHistorial.some((registro) => registro.entrenamiento_asignado_id === plan.id);
                  return (
                    <div key={plan.id} className="bg-[#090d12]/90 ring-1 ring-white/[0.07] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <p className={`font-black ${temaActual.textPrimary}`}>{plan.ejercicio}</p>
                        <p className="text-xs text-slate-300 mt-0.5">{plan.fecha} • {plan.series} × {plan.repeticiones_min || plan.repeticiones}{(plan.repeticiones_max || plan.repeticiones) !== (plan.repeticiones_min || plan.repeticiones) ? `–${plan.repeticiones_max}` : ''} reps • {plan.peso_objetivo_kg == null ? 'Peso libre' : `${plan.peso_objetivo_kg} kg objetivo`}</p>
                        {plan.notas_tecnicas && <p className="text-xs text-slate-400 mt-1">{plan.notas_tecnicas}</p>}
                      </div>
                      {completado ? (
                        <span className="px-3 py-2 text-emerald-300 text-xs font-bold rounded-xl bg-emerald-500/10 ring-1 ring-emerald-500/20">Resultado registrado</span>
                      ) : (
                        <button onClick={() => setPlanACompletar(plan)} className={`px-3.5 py-2 bg-gradient-to-r ${temaActual.gradient} text-slate-950 text-xs font-black rounded-xl active:scale-95 transition-all`}>
                          Registrar resultado real
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
          {miHistorial.length > 0 && <ProgressChart records={miHistorial} tema={temaActual} />}
          <div className="bg-[#121820]/85 backdrop-blur-xl ring-1 ring-white/[0.08] border-t border-white/[0.10] rounded-3xl p-5 sm:p-6 shadow-xl">
            <h3 className="text-lg font-black mb-4 text-white">Mi Historial de Levantamientos</h3>
            {cargandoDatos ? (
              <SkeletonList rows={2} label="Cargando tu historial…" />
            ) : miHistorial.length === 0 ? (
              <EmptyState
                icon={TrendingUp}
                title="Todavía no hay marcas registradas"
                description="Registra el resultado real de tus entrenamientos y aquí verás tu progreso."
              />
            ) : (
              <div className="space-y-3">
                {miHistorial.map((h) => (
                  <div key={h.id} className="bg-[#090d12]/90 ring-1 ring-white/[0.07] rounded-2xl p-4 space-y-2">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className={`font-black ${temaActual.textPrimary}`}>{h.ejercicio}</p>
                        <p className="text-xs text-slate-400">{h.fecha} • {h.series}x{h.repeticiones} • RPE {h.rpe}</p>
                      </div>
                      <span className="text-lg font-black text-white tabular-nums">{h.peso_kg} kg</span>
                    </div>

                    {editandoFeedbackId === h.id ? (
                      <div className="flex gap-2 pt-2 border-t border-white/5">
                        <input
                          type="text"
                          value={textoFeedback}
                          onChange={(e) => setTextoFeedback(e.target.value)}
                          placeholder="¿Cómo sentiste el peso hoy?"
                          className="flex-1 bg-slate-900 ring-1 ring-white/10 rounded-xl px-3 py-1.5 text-xs text-white"
                        />
                        <button onClick={() => guardarFeedbackAlumno(h.id)} className="px-3 py-1.5 bg-emerald-500 text-slate-950 font-bold rounded-xl text-xs">Enviar</button>
                        <button onClick={() => setEditandoFeedbackId(null)} className="px-3 py-1.5 bg-slate-800 text-white font-bold rounded-xl text-xs">X</button>
                      </div>
                    ) : (
                      <div className="flex justify-between items-center pt-2 border-t border-white/5">
                        <p className="text-xs text-cyan-300">{h.feedback_alumno ? `💬 Mi nota: "${h.feedback_alumno}"` : 'Sin comentario'}</p>
                        <button onClick={() => { setEditandoFeedbackId(h.id); setTextoFeedback(h.feedback_alumno || ''); }} className={`text-xs font-bold ${temaActual.textPrimary} flex items-center gap-1 active:scale-95 transition-all`}>
                          <MessageSquarePlus className="w-3.5 h-3.5" /> {h.feedback_alumno ? 'Editar' : 'Añadir nota'}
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

      {activeTab === 'coach' && <CoachProfileCard />}

      {activeTab === 'notas' && (
        <div className="bg-[#121820]/85 backdrop-blur-xl ring-1 ring-white/[0.08] border-t border-white/[0.10] rounded-3xl p-5 sm:p-6 space-y-3 shadow-xl">
          <h3 className="text-lg font-black mb-2 text-white">Comunicados de Carlos</h3>
          {misNotas.map((n) => (
            <div key={n.id} className="bg-[#090d12]/90 ring-1 ring-white/[0.07] rounded-2xl p-4">
              <h4 className="font-black text-white text-sm">{n.titulo}</h4>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">{n.contenido}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}