'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import api from '../../../../lib/api';

interface MedicalRecord {
    id: string;
    title: string;
    type: string;
    description: string | null;
    createdAt: Date;
}

interface Appointment {
    id: string;
    date: Date;
    type: string;
    status: string;
}

interface Patient {
    id: string;
    firstName: string;
    lastName: string;
    email: string | null;
    phone: string | null;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    medicalRecords?: MedicalRecord[];
    appointments?: Appointment[];
}

export default function PatientProfilePage() {
    const params = useParams();
    const [patient, setPatient] = useState<Patient | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchPatient = async () => {
            if (!params.id) return;
            try {
                const response = await api.get(`/api/patients/${params.id}`);
                setPatient(response.data);
            } catch (error) {
                console.error('Failed to fetch patient:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchPatient();
    }, [params.id]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
            </div>
        );
    }

    if (!patient) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px]">
                <h2 className="text-xl font-bold text-gray-700 dark:text-gray-300">Paciente no encontrado</h2>
                <Link href="/patients" className="mt-4 text-primary hover:underline">Volver a la lista</Link>
            </div>
        );
    }

    const getRecordUiData = (type: string) => {
        const t = type.toLowerCase();
        if (t.includes('laboratorio') || t.includes('lab')) return { icon: 'biotech', bg: 'bg-[#daa60b]', bgLight: 'bg-[#daa60b]/20', border: 'border-[#daa60b]/30', text: 'text-[#daa60b]' };
        if (t.includes('consulta')) return { icon: 'medical_information', bg: 'bg-primary', bgLight: 'bg-primary/20', border: 'border-primary/30', text: 'text-primary' };
        if (t.includes('radi')) return { icon: 'radiology', bg: 'bg-indigo-500', bgLight: 'bg-indigo-500/20', border: 'border-indigo-500/30', text: 'text-indigo-500' };
        if (t.includes('receta')) return { icon: 'prescriptions', bg: 'bg-rose-500', bgLight: 'bg-rose-500/20', border: 'border-rose-500/30', text: 'text-rose-500' };
        return { icon: 'clinical_notes', bg: 'bg-slate-400', bgLight: 'bg-slate-400/20', border: 'border-slate-400/30', text: 'text-slate-500' };
    };

    return (
        <div className="flex flex-col lg:flex-row w-full bg-white dark:bg-slate-900 rounded-2xl shadow-sm ring-1 ring-slate-200 dark:ring-slate-800 overflow-hidden min-h-[calc(100vh-10rem)]">
            {/* Left Sidebar Navigation for Patient */}
            <aside className="w-full lg:w-72 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-6 flex flex-col gap-6 shrink-0 custom-scrollbar overflow-y-auto">
                {/* Patient Mini Identifier */}
                <div className="flex items-center gap-3 p-3 bg-primary/5 dark:bg-primary/10 rounded-xl border border-primary/20">
                    <div className="size-12 rounded-full overflow-hidden flex items-center justify-center bg-primary/20 text-primary uppercase font-bold text-xl shrink-0">
                        {patient.firstName[0]}{patient.lastName[0]}
                    </div>
                    <div className="flex flex-col overflow-hidden">
                        <h3 className="font-bold text-slate-900 dark:text-white text-sm truncate">{patient.firstName} {patient.lastName}</h3>
                        <p className="text-xs text-slate-500 truncate">ID: #AUR-{patient.id.substring(0, 6).toUpperCase()}</p>
                    </div>
                </div>

                {/* Patient Menu */}
                <div className="flex flex-col gap-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-3 mb-2">Menú del Paciente</p>
                    <a className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all" href="#">
                        <span className="material-symbols-outlined text-[20px]">grid_view</span>
                        <span className="text-sm font-semibold">Resumen</span>
                    </a>
                    <a className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-primary text-white shadow-md shadow-primary/20 transition-all" href="#">
                        <span className="material-symbols-outlined text-[20px]">history</span>
                        <span className="text-sm font-semibold">Historial Médico</span>
                    </a>
                    <a className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all" href="#">
                        <span className="material-symbols-outlined text-[20px]">monitoring</span>
                        <span className="text-sm font-semibold">Signos Vitales</span>
                    </a>
                    <a className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all" href="#">
                        <span className="material-symbols-outlined text-[20px]">medication</span>
                        <span className="text-sm font-semibold">Recetas</span>
                    </a>
                    <a className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all" href="#">
                        <span className="material-symbols-outlined text-[20px]">lab_research</span>
                        <span className="text-sm font-semibold">Laboratorios</span>
                    </a>
                </div>

                <div className="mt-auto border-t border-slate-100 dark:border-slate-800 pt-6">
                    <a className="flex items-center gap-3 px-3 py-2 text-slate-500 hover:text-primary transition-colors" href="#">
                        <span className="material-symbols-outlined">settings</span>
                        <span className="text-sm font-semibold">Ajustes del Expediente</span>
                    </a>
                </div>
            </aside>

            {/* Main Content Area */}
            <section className="flex-1 bg-slate-50 dark:bg-background-dark/50 p-6 lg:p-10 space-y-8 overflow-y-auto custom-scrollbar relative">
                {/* Patient Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="px-2 py-0.5 bg-accent-lilac/20 text-accent-lilac text-[10px] font-bold uppercase rounded border border-accent-lilac/30 tracking-wider">Hospitalizado</span>
                            <span className={`px-2 py-0.5 ${patient.isActive ? 'bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'} text-[10px] font-bold uppercase rounded border tracking-wider`}>
                                {patient.isActive ? 'Activo' : 'Archivado'}
                            </span>
                        </div>
                        <h1 className="text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">{patient.firstName} {patient.lastName}</h1>
                        <p className="text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2 md:gap-3 text-sm">
                            <span>{patient.email || 'Sin correo electrónico'}</span>
                            <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">|</span>
                            <span>{patient.phone || 'Sin teléfono'}</span>
                            <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">|</span>
                            <span>Registrado: {new Date(patient.createdAt).toLocaleDateString()}</span>
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-sm hover:bg-slate-50 dark:hover:bg-slate-700 transition-all flex items-center gap-2">
                            <span className="material-symbols-outlined text-[18px]">print</span>
                            <span className="hidden sm:inline">Imprimir</span>
                        </button>
                        <button className="px-4 py-2 rounded-xl bg-primary text-white font-bold text-sm shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2">
                            <span className="material-symbols-outlined text-[18px]">edit</span>
                            <span className="hidden sm:inline">Actualizar</span>
                        </button>
                    </div>
                </div>

                {/* Vitals Grid (Static mock data based on template to show UI) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-2 bg-rose-50 dark:bg-rose-900/20 rounded-lg text-rose-500">
                                <span className="material-symbols-outlined">favorite</span>
                            </div>
                            <span className="text-rose-500 text-xs font-bold flex items-center gap-1">
                                <span className="material-symbols-outlined text-sm">trending_down</span> 2.4%
                            </span>
                        </div>
                        <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Ritmo Cardíaco</p>
                        <div className="flex items-baseline gap-1 mt-1">
                            <h4 className="text-2xl font-black text-slate-900 dark:text-white leading-none">72</h4>
                            <span className="text-xs text-slate-400 uppercase font-bold">lpm</span>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-primary">
                                <span className="material-symbols-outlined">blood_pressure</span>
                            </div>
                            <span className="text-green-500 text-xs font-bold flex items-center gap-1">
                                <span className="material-symbols-outlined text-sm">trending_up</span> 1.1%
                            </span>
                        </div>
                        <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Presión Arterial</p>
                        <div className="flex items-baseline gap-1 mt-1">
                            <h4 className="text-2xl font-black text-slate-900 dark:text-white leading-none">120/80</h4>
                            <span className="text-xs text-slate-400 uppercase font-bold">mmhg</span>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-2 bg-cyan-50 dark:bg-cyan-900/20 rounded-lg text-cyan-500">
                                <span className="material-symbols-outlined">air</span>
                            </div>
                            <span className="text-slate-400 text-xs font-bold flex items-center gap-1">
                                <span className="material-symbols-outlined text-sm">horizontal_rule</span> 0.0%
                            </span>
                        </div>
                        <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">SpO2</p>
                        <div className="flex items-baseline gap-1 mt-1">
                            <h4 className="text-2xl font-black text-slate-900 dark:text-white leading-none">98</h4>
                            <span className="text-xs text-slate-400 uppercase font-bold">%</span>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-2 bg-orange-50 dark:bg-orange-900/20 rounded-lg text-orange-500">
                                <span className="material-symbols-outlined">device_thermostat</span>
                            </div>
                            <span className="text-green-500 text-xs font-bold flex items-center gap-1">
                                <span className="material-symbols-outlined text-sm">trending_up</span> 0.2%
                            </span>
                        </div>
                        <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Temperatura</p>
                        <div className="flex items-baseline gap-1 mt-1">
                            <h4 className="text-2xl font-black text-slate-900 dark:text-white leading-none">98.6</h4>
                            <span className="text-xs text-slate-400 uppercase font-bold">°C</span>
                        </div>
                    </div>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                    {/* History Timeline */}
                    <div className="xl:col-span-2 space-y-6">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg lg:text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                                <span className="material-symbols-outlined text-primary">clinical_notes</span>
                                Historial Clínico
                            </h3>
                            <button className="text-primary text-sm font-bold hover:underline">Ver Todo</button>
                        </div>

                        <div className="relative space-y-8 before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-primary/50 before:via-accent-lilac/30 before:to-transparent">
                            {patient.medicalRecords && patient.medicalRecords.length > 0 ? (
                                patient.medicalRecords.map((record) => {
                                    const ui = getRecordUiData(record.type);
                                    return (
                                        <div key={record.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
                                            <div className={`flex items-center justify-center size-10 rounded-full border border-white dark:border-slate-900 ${ui.bg} text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10`}>
                                                <span className="material-symbols-outlined text-[18px]">{ui.icon}</span>
                                            </div>
                                            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm transition-shadow hover:shadow-md">
                                                <div className="flex items-center justify-between space-x-2 mb-2">
                                                    <time className="font-bold text-slate-900 dark:text-white text-sm">
                                                        {new Date(record.createdAt).toLocaleDateString('es-MX', { year: 'numeric', month: 'short', day: 'numeric' })}
                                                    </time>
                                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${ui.bgLight} ${ui.text} border ${ui.border} uppercase`}>
                                                        {record.type}
                                                    </span>
                                                </div>
                                                <h4 className="text-slate-800 dark:text-slate-200 font-bold text-base mb-1">{record.title}</h4>
                                                <p className="text-slate-500 dark:text-slate-400 text-sm line-clamp-2" title={record.description || ''}>{record.description || 'Sin notas adicionales'}</p>
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="text-center py-8 text-slate-500 dark:text-slate-400 w-full relative z-10 bg-slate-50 dark:bg-slate-900 rounded-xl">
                                    No hay expedientes médicos registrados para este paciente.
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Column: Medical Alerts, Appointments & Prescriptions */}
                    <div className="space-y-8">
                        {/* Upcoming Appointments */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg lg:text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                                    <span className="material-symbols-outlined text-primary">event_available</span>
                                    Citas Acordadas
                                </h3>
                                <button className="text-primary text-sm font-bold hover:underline">Ver Todas</button>
                            </div>
                            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
                                {patient.appointments && patient.appointments.length > 0 ? (
                                    patient.appointments.map((apt) => {
                                        const aptDate = new Date(apt.date);
                                        const isPast = aptDate < new Date();
                                        return (
                                            <div key={apt.id} className="p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                                <div className="flex flex-col">
                                                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{apt.type}</p>
                                                    <p className="text-xs text-slate-500">
                                                        {aptDate.toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' })} a las {aptDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </p>
                                                </div>
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${apt.status === 'Completed' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                                                        apt.status === 'Cancelled' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                                                            isPast ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400' :
                                                                'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                                    }`}>
                                                    {apt.status === 'Completed' ? 'Completada' : apt.status === 'Cancelled' ? 'Cancelada' : isPast ? 'Pasada' : 'Programada'}
                                                </span>
                                            </div>
                                        );
                                    })
                                ) : (
                                    <div className="p-6 text-center text-slate-500 text-sm">
                                        No hay citas en el registro.
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Medical Alerts Section */}
                        <div className="space-y-4">
                            <h3 className="text-lg lg:text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                                <span className="material-symbols-outlined text-rose-500">warning</span>
                                Alertas Médicas
                            </h3>
                            <div className="space-y-3">
                                <div className="flex items-center gap-4 p-4 rounded-xl border border-rose-100 bg-rose-50/50 dark:bg-rose-900/10 dark:border-rose-900/30">
                                    <div className="p-2 bg-rose-500 text-white rounded-lg">
                                        <span className="material-symbols-outlined text-[20px]">allergy</span>
                                    </div>
                                    <div>
                                        <p className="text-sm font-black text-rose-600 dark:text-rose-400">Alergia Severa: Penicilina</p>
                                        <p className="text-xs text-rose-500/80">Confirmada en 2018. Reacción: Riesgo de anafilaxia.</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 p-4 rounded-xl border border-amber-100 bg-amber-50/50 dark:bg-amber-900/10 dark:border-amber-900/30">
                                    <div className="p-2 bg-amber-500 text-white rounded-lg">
                                        <span className="material-symbols-outlined text-[20px]">warning</span>
                                    </div>
                                    <div>
                                        <p className="text-sm font-black text-amber-600 dark:text-amber-400">Historia Familiar: Diabetes Tipo 2</p>
                                        <p className="text-xs text-amber-500/80">Historial por el lado materno. Se recomienda monitoreo regular.</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Current Medications */}
                        <div className="space-y-4">
                            <h3 className="text-lg lg:text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                                <span className="material-symbols-outlined text-[#daa60b]">pill</span>
                                Recetas Activas
                            </h3>
                            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
                                <div className="p-4 flex items-center justify-between">
                                    <div className="flex flex-col">
                                        <p className="text-sm font-bold text-slate-800 dark:text-slate-200">Atorvastatina</p>
                                        <p className="text-xs text-slate-500">10mg • Diario (Tarde)</p>
                                    </div>
                                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 uppercase">Activa</span>
                                </div>
                                <div className="p-4 flex items-center justify-between">
                                    <div className="flex flex-col">
                                        <p className="text-sm font-bold text-slate-800 dark:text-slate-200">Omeprazol</p>
                                        <p className="text-xs text-slate-500">20mg • Diario (Mañana)</p>
                                    </div>
                                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 uppercase">Activa</span>
                                </div>
                                <div className="p-4 flex items-center justify-between">
                                    <div className="flex flex-col">
                                        <p className="text-sm font-bold text-slate-800 dark:text-slate-200">Ibuprofeno</p>
                                        <p className="text-xs text-slate-500">400mg • Según sea necesario para dolor</p>
                                    </div>
                                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 border border-slate-200 dark:border-slate-700 uppercase">En Pausa</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
