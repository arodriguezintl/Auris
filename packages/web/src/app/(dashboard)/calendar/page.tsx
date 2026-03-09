'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '../../../lib/api';

type ViewMode = 'day' | 'week' | 'month';

interface Appointment {
    id: string;
    date: Date;
    type: string;
    status: string;
    notes?: string;
    patient: { id: string; firstName: string; lastName: string };
    doctor: { firstName: string; lastName: string };
}

const WEEK_DAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const MONTH_NAMES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];

export default function CalendarPage() {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
    const [view, setView] = useState<ViewMode>('week');
    const [currentDate, setCurrentDate] = useState(new Date());

    useEffect(() => {
        const fetchAppointments = async () => {
            try {
                const response = await api.get('/api/appointments');
                const data = response.data.map((apt: any) => ({
                    ...apt,
                    date: new Date(apt.date)
                }));
                setAppointments(data);
                if (data.length > 0) {
                    const todayApt = data.find((a: Appointment) => a.date >= new Date());
                    setSelectedAppointment(todayApt || data[0]);
                }
            } catch (error) {
                console.error('Failed to fetch appointments:', error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchAppointments();
    }, []);

    const getTypeColor = (type: string) => {
        const t = type.toLowerCase();
        if (t.includes('cirugía') || t.includes('surgery')) return { bg: 'bg-accent-lilac/15', border: 'border-accent-lilac', text: 'text-accent-lilac', icon: 'apparel' };
        if (t.includes('seguimiento') || t.includes('follow')) return { bg: 'bg-[#daa60b]/15', border: 'border-[#daa60b]', text: 'text-[#daa60b]', icon: 'event_repeat' };
        if (t.includes('audiología') || t.includes('audio')) return { bg: 'bg-teal-500/15', border: 'border-teal-500', text: 'text-teal-600 dark:text-teal-400', icon: 'hearing' };
        return { bg: 'bg-primary/10', border: 'border-primary', text: 'text-primary', icon: 'medical_information' };
    };

    // ── Navegación ──────────────────────────────────────────────────────
    const navigate = (dir: number) => {
        const d = new Date(currentDate);
        if (view === 'day') d.setDate(d.getDate() + dir);
        else if (view === 'week') d.setDate(d.getDate() + dir * 7);
        else d.setMonth(d.getMonth() + dir);
        setCurrentDate(d);
    };

    const goToday = () => setCurrentDate(new Date());

    // ── Helpers de semana ────────────────────────────────────────────────
    const getWeekStart = (date: Date) => {
        const d = new Date(date);
        const day = d.getDay(); // 0=Sun, 1=Mon
        const diff = day === 0 ? -6 : 1 - day;
        d.setDate(d.getDate() + diff);
        d.setHours(0, 0, 0, 0);
        return d;
    };

    const weekStart = getWeekStart(currentDate);
    const weekDates = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(weekStart);
        d.setDate(d.getDate() + i);
        return d;
    });

    // ── Helpers de mes ───────────────────────────────────────────────────
    const getMonthGrid = (date: Date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startDow = firstDay.getDay(); // 0=Sun
        const startOffset = startDow === 0 ? 6 : startDow - 1; // Monday-based
        const days: (Date | null)[] = [];
        for (let i = 0; i < startOffset; i++) days.push(null);
        for (let i = 1; i <= lastDay.getDate(); i++) days.push(new Date(year, month, i));
        return days;
    };

    const isSameDay = (a: Date, b: Date) =>
        a.getDate() === b.getDate() && a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear();

    const aptsForDay = (day: Date) => appointments.filter(a => isSameDay(a.date, day));

    // ── Label de período ─────────────────────────────────────────────────
    const periodLabel = () => {
        if (view === 'day') {
            return currentDate.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
        }
        if (view === 'week') {
            const end = weekDates[6];
            return `${weekDates[0].getDate()} – ${end.getDate()} de ${MONTH_NAMES[end.getMonth()]} ${end.getFullYear()}`;
        }
        return `${MONTH_NAMES[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
    };

    // ── Render de evento en grid de horas ───────────────────────────────
    const EventBlock = ({ apt, dayApts }: { apt: Appointment; dayApts: Appointment[] }) => {
        const hour = apt.date.getHours();
        const minute = apt.date.getMinutes();
        const topOffset = (hour - 8 + minute / 60) * 80;

        // Overlap logic assuming 1h duration (60 * 60 * 1000)
        const aptStart = apt.date.getTime();
        const aptEnd = aptStart + 60 * 60 * 1000;
        const overlappingApts = dayApts.filter(a => {
            const start = a.date.getTime();
            const end = start + 60 * 60 * 1000;
            return Math.max(aptStart, start) < Math.min(aptEnd, end);
        });
        overlappingApts.sort((a, b) => a.date.getTime() - b.date.getTime() || a.id.localeCompare(b.id));
        const index = overlappingApts.findIndex(a => a.id === apt.id);
        const totalOverlaps = overlappingApts.length;
        const width = totalOverlaps > 1 ? `calc(${100 / totalOverlaps}% - 8px)` : 'calc(100% - 8px)';
        const left = totalOverlaps > 1 ? `calc(${index * (100 / totalOverlaps)}% + 4px)` : '4px';

        const colors = getTypeColor(apt.type || '');
        const isSelected = selectedAppointment?.id === apt.id;
        return (
            <div
                onClick={() => setSelectedAppointment(apt)}
                className={`absolute h-[70px] ${colors.bg} border-l-4 ${colors.border} rounded-lg p-1.5 shadow-sm cursor-pointer transition-all hover:scale-[1.02] ${isSelected ? 'ring-2 ring-offset-1 ring-primary/50' : ''}`}
                style={{ top: `${topOffset}px`, width, left, zIndex: 10 + index }}
            >
                <div className="flex justify-between items-start gap-1">
                    <p className={`text-[9px] font-extrabold ${colors.text} uppercase tracking-wider truncate`}>{apt.type || 'Consulta'}</p>
                    <span className="text-[8px] font-bold bg-white/60 dark:bg-black/20 text-slate-700 dark:text-slate-300 px-1 rounded truncate shrink-0 max-w-[60%]" title={`Dr/Dra. ${apt.doctor?.firstName} ${apt.doctor?.lastName}`}>
                        Dr. {apt.doctor?.lastName}
                    </span>
                </div>
                <h4 className="text-[11px] leading-tight font-bold mt-0.5 text-slate-900 dark:text-white truncate" title={`${apt.patient.firstName} ${apt.patient.lastName}`}>
                    {apt.patient.firstName} {apt.patient.lastName}
                </h4>
                <div className="flex items-center gap-1 mt-1 text-[9px] text-slate-500">
                    <span className="material-symbols-outlined text-[10px]">schedule</span>
                    {apt.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
            </div>
        );
    };

    // ── Vista Semana ─────────────────────────────────────────────────────
    const WeekView = () => (
        <div className="flex flex-col border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900/50 overflow-hidden shadow-sm h-full max-h-[1000px]">
            {/* Header */}
            <div className="grid grid-cols-[60px_1fr] md:grid-cols-[80px_1fr] bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 shrink-0">
                <div className="p-2 text-[10px] font-bold text-slate-400 text-center uppercase border-r border-slate-200 dark:border-slate-800 flex items-center justify-center">Hora</div>
                <div className="grid grid-cols-7 divide-x divide-slate-200 dark:divide-slate-800">
                    {weekDates.map((day, idx) => {
                        const isToday = isSameDay(day, new Date());
                        return (
                            <div key={idx} className={`text-center py-2 text-sm font-bold ${idx >= 5 ? 'bg-slate-50 dark:bg-slate-800/30 text-slate-400' : 'dark:text-white'}`}>
                                <div className="text-[10px] text-slate-500 font-semibold mb-1">{WEEK_DAYS[idx]}</div>
                                <div className={`inline-flex items-center justify-center h-6 w-6 rounded-full text-xs ${isToday ? 'bg-primary text-white' : ''}`}>{day.getDate()}</div>
                            </div>
                        );
                    })}
                </div>
            </div>
            {/* Body */}
            <div className="flex-1 overflow-y-auto custom-scrollbar">
                <div className="relative grid grid-cols-[60px_1fr] md:grid-cols-[80px_1fr]">
                    {/* Time labels */}
                    <div className="flex flex-col text-center text-[10px] font-semibold text-slate-400 border-r border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80">
                        {HOURS.map(h => (
                            <div key={h} className="h-20 pt-2 border-b border-slate-100 dark:border-slate-800">
                                {h <= 12 ? h : h - 12} {h < 12 ? 'AM' : 'PM'}
                            </div>
                        ))}
                    </div>
                    {/* Events grid */}
                    <div className="relative grid grid-cols-7 divide-x divide-slate-200 dark:divide-slate-800">
                        <div className="absolute inset-0 flex flex-col pointer-events-none">
                            {Array.from({ length: HOURS.length }).map((_, i) => (
                                <div key={i} className="h-20 border-b border-slate-100 dark:border-slate-800" />
                            ))}
                        </div>
                        {weekDates.map((day, i) => {
                            const dayApts = aptsForDay(day);
                            return (
                                <div key={i} className={`relative h-[1040px] ${i >= 5 ? 'bg-slate-50/50 dark:bg-slate-800/20' : ''}`}>
                                    {dayApts.map(apt => <EventBlock key={apt.id} apt={apt} dayApts={dayApts} />)}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );

    // ── Vista Día ────────────────────────────────────────────────────────
    const DayView = () => {
        const dayApts = aptsForDay(currentDate);
        const isToday = isSameDay(currentDate, new Date());
        return (
            <div className="flex flex-col border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900/50 overflow-hidden shadow-sm h-full max-h-[1000px]">
                <div className="grid grid-cols-[60px_1fr] md:grid-cols-[80px_1fr] bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 shrink-0">
                    <div className="p-2 text-[10px] font-bold text-slate-400 text-center uppercase border-r border-slate-200 dark:border-slate-800 flex items-center justify-center">Hora</div>
                    <div className="text-center py-2">
                        <div className="text-[10px] text-slate-500 font-semibold mb-1">
                            {currentDate.toLocaleDateString('es-MX', { weekday: 'long' }).toUpperCase()}
                        </div>
                        <div className={`inline-flex items-center justify-center h-7 w-7 rounded-full text-sm font-bold ${isToday ? 'bg-primary text-white' : 'dark:text-white'}`}>
                            {currentDate.getDate()}
                        </div>
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto custom-scrollbar">
                    <div className="relative grid grid-cols-[60px_1fr] md:grid-cols-[80px_1fr]">
                        <div className="flex flex-col text-center text-[10px] font-semibold text-slate-400 border-r border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80">
                            {HOURS.map(h => (
                                <div key={h} className="h-20 pt-2 border-b border-slate-100 dark:border-slate-800">
                                    {h <= 12 ? h : h - 12} {h < 12 ? 'AM' : 'PM'}
                                </div>
                            ))}
                        </div>
                        <div className="relative h-[1040px]">
                            <div className="absolute inset-0 flex flex-col pointer-events-none">
                                {Array.from({ length: HOURS.length }).map((_, i) => (
                                    <div key={i} className="h-20 border-b border-slate-100 dark:border-slate-800" />
                                ))}
                            </div>
                            {dayApts.length === 0 && (
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 gap-2">
                                    <span className="material-symbols-outlined text-4xl opacity-40">event_busy</span>
                                    <p className="text-sm font-medium">Sin citas para este día</p>
                                </div>
                            )}
                            {dayApts.map(apt => <EventBlock key={apt.id} apt={apt} dayApts={dayApts} />)}
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    // ── Vista Mes ────────────────────────────────────────────────────────
    const MonthView = () => {
        const grid = getMonthGrid(currentDate);
        const today = new Date();
        return (
            <div className="flex flex-col border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900/50 overflow-hidden shadow-sm h-full">
                {/* Day headers */}
                <div className="grid grid-cols-7 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 shrink-0">
                    {WEEK_DAYS.map(d => (
                        <div key={d} className="text-center py-2 text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">{d}</div>
                    ))}
                </div>
                {/* Grid */}
                <div className="flex-1 grid grid-cols-7 auto-rows-fr divide-x divide-y divide-slate-100 dark:divide-slate-800 overflow-y-auto custom-scrollbar">
                    {grid.map((day, i) => {
                        if (!day) return <div key={`empty-${i}`} className="bg-slate-50/50 dark:bg-slate-800/10 min-h-[80px]" />;
                        const dayApts = aptsForDay(day);
                        const isToday = isSameDay(day, today);
                        const isCurrentMonth = day.getMonth() === currentDate.getMonth();
                        return (
                            <div
                                key={i}
                                onClick={() => { setCurrentDate(day); setView('day'); }}
                                className={`min-h-[80px] p-1.5 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors ${!isCurrentMonth ? 'opacity-40' : ''}`}
                            >
                                <div className={`inline-flex items-center justify-center h-6 w-6 rounded-full text-xs font-bold mb-1 ${isToday ? 'bg-primary text-white' : 'text-slate-700 dark:text-slate-300'}`}>
                                    {day.getDate()}
                                </div>
                                <div className="flex flex-col gap-0.5">
                                    {dayApts.slice(0, 2).map(apt => {
                                        const colors = getTypeColor(apt.type);
                                        return (
                                            <div
                                                key={apt.id}
                                                onClick={e => { e.stopPropagation(); setSelectedAppointment(apt); }}
                                                className={`text-[9px] font-semibold truncate rounded px-1 py-0.5 ${colors.bg} ${colors.text} border-l-2 ${colors.border}`}
                                            >
                                                {apt.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} {apt.patient.firstName}
                                            </div>
                                        );
                                    })}
                                    {dayApts.length > 2 && (
                                        <div className="text-[9px] text-slate-500 font-medium pl-1">+{dayApts.length - 2} más</div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    };

    return (
        <div className="flex flex-col xl:flex-row h-[calc(100vh-8rem)] w-full overflow-hidden bg-white dark:bg-background-dark/50 shadow-sm ring-1 ring-slate-200 dark:ring-slate-800 rounded-2xl">
            {/* Main Content */}
            <main className="flex-1 flex flex-col min-w-0">
                {/* Header */}
                <div className="p-4 md:p-6 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 shrink-0">
                    <div className="flex items-center gap-3 flex-wrap">
                        {/* Vista selector */}
                        <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
                            {(['day', 'week', 'month'] as ViewMode[]).map(v => (
                                <button
                                    key={v}
                                    id={`calendar-view-${v}`}
                                    onClick={() => setView(v)}
                                    className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-all ${view === v
                                        ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white font-bold'
                                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-300'
                                        }`}
                                >
                                    {v === 'day' ? 'Día' : v === 'week' ? 'Semana' : 'Mes'}
                                </button>
                            ))}
                        </div>

                        {/* Navegación */}
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => navigate(-1)}
                                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-500 dark:text-slate-400"
                            >
                                <span className="material-symbols-outlined text-lg">chevron_left</span>
                            </button>
                            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 capitalize min-w-[160px] text-center">
                                {periodLabel()}
                            </span>
                            <button
                                onClick={() => navigate(1)}
                                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-500 dark:text-slate-400"
                            >
                                <span className="material-symbols-outlined text-lg">chevron_right</span>
                            </button>
                            <button
                                onClick={goToday}
                                className="ml-1 px-3 py-1 text-xs font-bold bg-primary/10 text-primary rounded-lg hover:bg-primary hover:text-white transition-all"
                            >
                                Hoy
                            </button>
                        </div>
                    </div>

                    {/* Leyenda */}
                    <div className="flex items-center gap-2">
                        <span className="flex items-center gap-1.5 px-2 py-1 bg-slate-50 dark:bg-slate-800 rounded text-xs font-bold text-slate-600 dark:text-slate-300">
                            <div className="size-2.5 rounded-full bg-primary" /> Consulta
                        </span>
                        <span className="flex items-center gap-1.5 px-2 py-1 bg-slate-50 dark:bg-slate-800 rounded text-xs font-bold text-slate-600 dark:text-slate-300">
                            <div className="size-2.5 rounded-full bg-teal-500" /> Audiología
                        </span>
                        <span className="flex items-center gap-1.5 px-2 py-1 bg-slate-50 dark:bg-slate-800 rounded text-xs font-bold text-slate-600 dark:text-slate-300">
                            <div className="size-2.5 rounded-full bg-[#daa60b]" /> Seguimiento
                        </span>
                    </div>
                </div>

                {/* Calendar View */}
                <div className="flex-1 overflow-hidden p-4 md:p-6">
                    {isLoading ? (
                        <div className="flex items-center justify-center h-full text-slate-400">
                            <span className="material-symbols-outlined animate-spin text-3xl text-primary">progress_activity</span>
                        </div>
                    ) : (
                        <>
                            {view === 'week' && <WeekView />}
                            {view === 'day' && <DayView />}
                            {view === 'month' && <MonthView />}
                        </>
                    )}
                </div>
            </main>

            {/* Detail Panel */}
            <aside className="w-full xl:w-80 border-t xl:border-t-0 xl:border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-background-dark flex flex-col shrink-0 overflow-y-auto custom-scrollbar">
                {selectedAppointment ? (
                    <div className="p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-lg font-bold dark:text-white">Detalles del Paciente</h2>
                            <button className="text-slate-400 hover:text-slate-600 transition-colors">
                                <span className="material-symbols-outlined">more_horiz</span>
                            </button>
                        </div>

                        <div className="flex flex-col items-center text-center mb-8">
                            <div className="size-24 rounded-full border-4 border-primary/20 p-1 mb-4 flex items-center justify-center bg-slate-50 dark:bg-slate-800 text-primary">
                                <span className="text-2xl font-extrabold text-primary">
                                    {selectedAppointment.patient?.firstName[0]}{selectedAppointment.patient?.lastName[0] || 'U'}
                                </span>
                            </div>
                            <h3 className="text-xl font-extrabold dark:text-white">{selectedAppointment.patient?.firstName} {selectedAppointment.patient?.lastName}</h3>
                            <p className="text-sm text-slate-500 font-medium mt-1">ID Paciente: #AUR-{selectedAppointment.id.substring(0, 4).toUpperCase()}</p>

                            <div className="flex gap-2 mt-4">
                                <span className={`px-3 py-1 text-[10px] font-bold rounded-full uppercase ${selectedAppointment.status === 'Confirmed'
                                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                    : selectedAppointment.status === 'Completed'
                                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                                        : selectedAppointment.status === 'Cancelled'
                                            ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                            : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                                    }`}>
                                    {selectedAppointment.status === 'Confirmed' ? 'Confirmada'
                                        : selectedAppointment.status === 'Completed' ? 'Completada'
                                            : selectedAppointment.status === 'Cancelled' ? 'Cancelada'
                                                : 'Programada'}
                                </span>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">Info. de Cita</h4>
                                <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
                                    <div className="flex items-center gap-3 mb-3">
                                        <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                                            <span className="material-symbols-outlined text-lg">{getTypeColor(selectedAppointment.type || '').icon}</span>
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold dark:text-white uppercase">{selectedAppointment.type || 'Consulta'}</p>
                                            <p className="text-[10px] text-slate-500">
                                                {selectedAppointment.date.toLocaleDateString('es-MX', { day: 'numeric', month: 'long' })} a las {selectedAppointment.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                            <p className="text-[11px] font-medium text-slate-700 dark:text-slate-300 mt-1 flex items-center gap-1">
                                                <span className="material-symbols-outlined text-[14px]">stethoscope</span>
                                                {selectedAppointment.doctor ? `Dr/Dra. ${selectedAppointment.doctor.firstName} ${selectedAppointment.doctor.lastName}` : 'Sin asignar'}
                                            </p>
                                        </div>
                                    </div>
                                    {selectedAppointment.notes && (
                                        <p className="text-[10px] text-slate-500 italic border-t border-primary/10 pt-2 mt-2">{selectedAppointment.notes}</p>
                                    )}
                                    <button className="w-full mt-3 py-2 bg-white dark:bg-slate-800 text-[11px] font-bold border border-primary/30 rounded-lg hover:bg-primary hover:text-white transition-all text-primary">Preparar Consultorio</button>
                                </div>
                            </div>

                            <div>
                                <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">Acciones Rápidas</h4>
                                <div className="space-y-2">
                                    <Link href={`/patients/${selectedAppointment.patient.id}`} className="w-full flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-left dark:text-slate-200">
                                        <span className="text-xs font-bold">Ver Historial Médico</span>
                                        <span className="material-symbols-outlined text-sm text-slate-400">chevron_right</span>
                                    </Link>
                                    <Link href={`/patients/${selectedAppointment.patient.id}`} className="w-full flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-left dark:text-slate-200">
                                        <span className="text-xs font-bold">Resultados de Laboratorio</span>
                                        <span className="material-symbols-outlined text-sm text-slate-400">chevron_right</span>
                                    </Link>
                                    <Link href={`/patients/${selectedAppointment.patient.id}`} className="w-full flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-left dark:text-slate-200">
                                        <span className="text-xs font-bold">Emitir Receta</span>
                                        <span className="material-symbols-outlined text-sm text-slate-400">chevron_right</span>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="p-6 flex flex-col items-center justify-center h-full text-center text-slate-400">
                        <span className="material-symbols-outlined text-4xl mb-4 opacity-50">touch_app</span>
                        <p className="text-sm">Selecciona una cita</p>
                        <p className="text-xs mt-1">Haz clic en cualquier bloque del calendario para ver detalles</p>
                    </div>
                )}
            </aside>
        </div>
    );
}
