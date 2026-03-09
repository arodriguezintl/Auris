'use client';

import { useState, useEffect } from 'react';
import api from '../../../lib/api';

interface Patient {
    id: string;
}

interface Appointment {
    id: string;
    date: Date;
    type: string;
    status: string;
    patient: { firstName: string; lastName: string };
    doctor: { firstName: string; lastName: string };
}
export default function DashboardPage() {
    const [stats, setStats] = useState({ upcomingAppointments: 0, totalPatients: 0 });
    const [upcomingAppointmentsList, setUpcomingAppointmentsList] = useState<Appointment[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [patientsRes, appointmentsRes] = await Promise.all([
                    api.get('/api/patients'),
                    api.get('/api/appointments')
                ]);

                const patients = patientsRes.data;
                const appointments = appointmentsRes.data.map((apt: any) => ({
                    ...apt,
                    date: new Date(apt.date)
                }));

                const upcoming = appointments
                    .filter((a: Appointment) => a.status === 'Scheduled' || a.status === 'Confirmed')
                    .sort((a: Appointment, b: Appointment) => a.date.getTime() - b.date.getTime())
                    .slice(0, 5);

                const todayBegin = new Date();
                todayBegin.setHours(0, 0, 0, 0);
                const todayEnd = new Date();
                todayEnd.setHours(23, 59, 59, 999);

                const todayApts = appointments.filter(
                    (a: Appointment) => a.date >= todayBegin && a.date <= todayEnd
                );

                setStats({
                    upcomingAppointments: todayApts.length,
                    totalPatients: patients.length,
                });

                setUpcomingAppointmentsList(upcoming);
            } catch (error) {
                console.error('Failed to fetch dashboard data:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            {/* Welcome Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Panel Principal</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium">Bienvenido de vuelta, <span className="text-primary font-bold">Dr. Julian</span>. ¿Listo para las sesiones de hoy?</p>
                </div>
                <div className="flex gap-3">
                    <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-semibold hover:bg-slate-50 transition-colors">
                        <span className="material-symbols-outlined text-sm">download</span> Exportar Reporte
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20">
                        <span className="material-symbols-outlined text-sm">add</span> Nuevo Registro
                    </button>
                </div>
            </div>

            {/* Top KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="group flex flex-col gap-4 rounded-2xl bg-white dark:bg-slate-800 p-6 shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-md transition-shadow relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-bl-full transition-transform group-hover:scale-110"></div>
                    <div className="flex items-center justify-between">
                        <div className="p-2 rounded-lg bg-primary/10 text-primary">
                            <span className="material-symbols-outlined">payments</span>
                        </div>
                        <span className="text-xs font-bold text-green-500 bg-green-50 dark:bg-green-500/10 px-2 py-1 rounded">+12.5%</span>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Ingresos Mensuales</p>
                        <p className="text-2xl font-black text-slate-900 dark:text-white mt-1 tracking-tight">$12,450.00</p>
                    </div>
                </div>

                <div className="group flex flex-col gap-4 rounded-2xl bg-white dark:bg-slate-800 p-6 shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-md transition-shadow relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-accent-lilac/5 rounded-bl-full transition-transform group-hover:scale-110"></div>
                    <div className="flex items-center justify-between">
                        <div className="p-2 rounded-lg bg-accent-lilac/10 text-[#b19cd9]">
                            <span className="material-symbols-outlined">groups</span>
                        </div>
                        <span className="text-xs font-bold text-green-500 bg-green-50 dark:bg-green-500/10 px-2 py-1 rounded">+2.1%</span>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Pacientes</p>
                        <p className="text-2xl font-black text-slate-900 dark:text-white mt-1 tracking-tight">{stats.totalPatients}</p>
                    </div>
                </div>

                <div className="group flex flex-col gap-4 rounded-2xl bg-white dark:bg-slate-800 p-6 shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-md transition-shadow relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-[#daa60b]/5 rounded-bl-full transition-transform group-hover:scale-110"></div>
                    <div className="flex items-center justify-between">
                        <div className="p-2 rounded-lg bg-[#daa60b]/10 text-[#daa60b]">
                            <span className="material-symbols-outlined">event_available</span>
                        </div>
                        <span className="text-xs font-bold text-green-500 bg-green-50 dark:bg-green-500/10 px-2 py-1 rounded">+5.8%</span>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Citas de Hoy</p>
                        <p className="text-2xl font-black text-slate-900 dark:text-white mt-1 tracking-tight">{stats.upcomingAppointments}</p>
                    </div>
                </div>
            </div>

            {/* Main Grid Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Performance & PRoximas Citas */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Revenue Trend Card */}
                    <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 border border-slate-100 dark:border-slate-700 shadow-sm">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Análisis de Desempeño</h3>
                            <select className="text-sm border-slate-200 rounded-lg dark:bg-slate-700 dark:border-slate-600 bg-transparent">
                                <option>Últimos 6 Meses</option>
                                <option>Últimos 12 Meses</option>
                            </select>
                        </div>
                        <div className="h-64 flex items-end justify-between gap-2 px-2">
                            {/* Simple bar chart representation */}
                            {['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN'].map((month, idx) => (
                                <div key={month} className="flex flex-col items-center gap-2 w-full">
                                    <div className={`w-full bg-primary/20 rounded-t-lg relative overflow-hidden group`} style={{ height: `${30 + idx * 15}%` }}>
                                        <div className="absolute bottom-0 w-full bg-primary transition-all group-hover:opacity-80" style={{ height: `${70 + idx * 5}%` }}></div>
                                    </div>
                                    <span className="text-[10px] font-bold text-slate-400">{month}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Próximas Citas Table (Reusing the Lab Reports style for appointments, or keeping standard table) */}
                    <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 border border-slate-100 dark:border-slate-700 shadow-sm">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Próximas Citas</h3>
                            <a className="text-sm font-bold text-primary hover:underline" href="#">Ver Todas</a>
                        </div>
                        <div className="space-y-4">
                            {upcomingAppointmentsList.length === 0 ? (
                                <p className="text-sm text-secondary dark:text-slate-400 text-center py-4">No hay citas próximas agendadas.</p>
                            ) : (
                                upcomingAppointmentsList.map((apt) => (
                                    <div key={apt.id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-700">
                                        <div className="flex items-center gap-4">
                                            <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-primary/10 text-primary uppercase font-bold text-sm">
                                                {apt.patient.firstName[0]}{apt.patient.lastName[0]}
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-slate-800 dark:text-white">
                                                    {apt.patient.firstName} {apt.patient.lastName}
                                                </p>
                                                <p className="text-[12px] text-slate-500">
                                                    {apt.date.toLocaleDateString()} {apt.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {apt.type || 'Consulta'}
                                                </p>
                                            </div>
                                        </div>
                                        <span className={`px-3 py-1 text-[10px] font-bold rounded-full uppercase ${apt.status === 'Confirmed' ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' : 'bg-yellow-100 text-[#daa60b] dark:bg-yellow-900/30 dark:text-[#daa60b]'}`}>
                                            {apt.status === 'Scheduled' ? 'Agendada' : apt.status === 'Confirmed' ? 'Confirmada' : apt.status}
                                        </span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column: Today's Schedule Timeline */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-100 dark:border-slate-700 shadow-sm flex flex-col h-full">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Today's Schedule</h3>
                            <span className="text-xs font-bold text-slate-400">{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        </div>

                        <div className="relative flex-1">
                            {/* Timeline line */}
                            <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-slate-100 dark:bg-slate-700"></div>

                            <div className="space-y-8 relative">
                                {upcomingAppointmentsList.length === 0 ? (
                                    <p className="pl-10 text-sm text-secondary">No appointments today.</p>
                                ) : (
                                    upcomingAppointmentsList.slice(0, 4).map((apt, index) => {
                                        // Alternate styling for timeline items
                                        const colorVariants = [
                                            { bg: 'bg-primary', ring: 'shadow-primary/40', box: 'bg-primary/5 border-primary/10 text-primary' },
                                            { bg: 'bg-[#b19cd9]', ring: 'shadow-[#b19cd9]/40', box: 'bg-[#b19cd9]/10 border-[#b19cd9]/20 text-[#b19cd9]' },
                                            { bg: 'bg-slate-300 dark:bg-slate-600', ring: '', box: 'bg-slate-50 dark:bg-slate-900 border-slate-100 dark:border-slate-700 text-slate-500' },
                                            { bg: 'bg-[#daa60b]', ring: 'shadow-[#daa60b]/40', box: 'bg-[#daa60b]/5 border-[#daa60b]/20 text-[#daa60b]' },
                                        ];
                                        const v = colorVariants[index % 4];

                                        return (
                                            <div key={apt.id} className="relative pl-10">
                                                <div className={`absolute left-1.5 top-1.5 h-3 w-3 rounded-full border-2 border-white dark:border-slate-800 z-10 shadow-sm ${v.bg} ${v.ring}`}></div>
                                                <div className="flex flex-col gap-1">
                                                    <div className="flex justify-between items-center">
                                                        <span className={`text-[10px] font-black uppercase tracking-wider ${v.box.split(' ').pop()}`}>
                                                            {apt.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </span>
                                                        {index === 1 && <span className="px-2 py-0.5 bg-[#b19cd9] text-white text-[8px] font-bold rounded-full">NEXT</span>}
                                                    </div>
                                                    <div className={`p-4 rounded-2xl border ${v.box.split(' text-')[0]}`}>
                                                        <p className="text-sm font-bold text-slate-800 dark:text-white">{apt.type || 'Consultation'}: {apt.patient.firstName}</p>
                                                        <p className="text-[12px] text-slate-500 mt-0.5">Room 101</p>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>

                        <button className="w-full mt-8 py-3 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold rounded-xl hover:bg-slate-200 transition-colors">
                            FULL SCHEDULE
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
