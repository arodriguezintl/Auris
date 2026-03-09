'use client';

import { useState, useEffect } from 'react';
import api from '../../../lib/api';

interface Patient {
    firstName: string;
    lastName: string;
    email: string;
}

interface MedicalRecord {
    id: string;
    title: string;
    type: string;
    description: string;
    findings?: string;
    diagnosis?: string;
    treatment?: string;
    createdAt: string;
    patient: Patient;
}

export default function RecordsPage() {
    const [records, setRecords] = useState<MedicalRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchRecords = async () => {
            try {
                const response = await api.get('/api/records');
                setRecords(response.data);
            } catch (error) {
                console.error('Failed to fetch records:', error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchRecords();
    }, []);

    const getTypeColor = (type: string) => {
        const t = type.toLowerCase();
        if (t.includes('laboratorio')) return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 border-purple-200 dark:border-purple-800';
        if (t.includes('radiología') || t.includes('x-ray')) return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800';
        if (t.includes('receta')) return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800';
        return 'bg-primary/10 text-primary border-primary/20';
    };

    return (
        <div className="flex flex-col h-[calc(100vh-140px)] rounded-2xl bg-surface-light shadow-sm ring-1 ring-slate-200 dark:bg-surface-dark dark:ring-slate-800 overflow-hidden">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-white dark:bg-slate-900/50">
                <div>
                    <h1 className="text-2xl font-bold dark:text-white">Expedientes Médicos</h1>
                    <p className="text-sm text-slate-500 mt-1">Historial clínico y documentos de tus pacientes</p>
                </div>
                <button className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg font-semibold hover:bg-primary/90 transition-colors shadow-sm">
                    <span className="material-symbols-outlined text-sm">add</span>
                    Nuevo Registro
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 bg-slate-50 dark:bg-background-dark/30 custom-scrollbar">
                {isLoading ? (
                    <div className="flex items-center justify-center h-full">
                        <span className="material-symbols-outlined animate-spin text-4xl text-primary">progress_activity</span>
                    </div>
                ) : records.length === 0 ? (
                    <div className="flex items-center justify-center h-full flex-col gap-4 text-slate-400">
                        <span className="material-symbols-outlined text-[64px] opacity-40">folder_open</span>
                        <p className="font-medium text-lg">No hay expedientes compartidos contigo</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {records.map((record) => (
                            <div key={record.id} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col group">
                                <div className="flex justify-between items-start mb-4">
                                    <span className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-md border ${getTypeColor(record.type)}`}>
                                        {record.type}
                                    </span>
                                    <span className="text-xs text-slate-400 font-medium bg-slate-50 dark:bg-slate-800 px-2 py-1 rounded">
                                        {new Date(record.createdAt).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })}
                                    </span>
                                </div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-tight mb-1 group-hover:text-primary transition-colors">{record.title}</h3>
                                <div className="flex items-center gap-2 text-sm text-slate-500 mb-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                                    <span className="material-symbols-outlined text-[16px]">person</span>
                                    <span className="font-medium">{record.patient.firstName} {record.patient.lastName}</span>
                                </div>

                                <div className="flex-1 space-y-3">
                                    {record.description && (
                                        <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">{record.description}</p>
                                    )}
                                    {record.diagnosis && (
                                        <div className="bg-red-50 dark:bg-red-900/10 p-3 rounded-lg border border-red-100 dark:border-red-900/20">
                                            <p className="text-[10px] font-bold uppercase text-red-600 dark:text-red-400 mb-1">Diagnóstico Principal</p>
                                            <p className="text-sm font-medium text-slate-800 dark:text-slate-300 line-clamp-1">{record.diagnosis}</p>
                                        </div>
                                    )}
                                    {record.treatment && (
                                        <div className="bg-primary/5 p-3 rounded-lg border border-primary/10">
                                            <p className="text-[10px] font-bold uppercase text-primary mb-1">Tratamiento Indicado</p>
                                            <p className="text-sm text-slate-700 dark:text-slate-300 line-clamp-2">{record.treatment}</p>
                                        </div>
                                    )}
                                </div>

                                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                                    <button className="text-xs font-bold text-primary hover:text-primary/80 transition-colors flex items-center gap-1">
                                        Ver Completo <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                                    </button>
                                    <div className="flex gap-2">
                                        <button className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors rounded-md hover:bg-slate-100 dark:hover:bg-slate-800">
                                            <span className="material-symbols-outlined text-[18px]">print</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
