'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '../../../lib/api';

interface Patient {
    id: string;
    firstName: string;
    lastName: string;
    email: string | null;
    phone: string | null;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export default function PatientsPage() {
    const [patients, setPatients] = useState<Patient[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchPatients = async () => {
            try {
                const response = await api.get('/api/patients');
                setPatients(response.data);
            } catch (error) {
                console.error('Failed to fetch patients:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchPatients();
    }, []);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-full min-h-[400px]">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-text-main dark:text-white">Pacientes</h1>
                    <p className="text-sm text-secondary dark:text-slate-400 mt-1">
                        Gestiona los expedientes y el historial clínico de tus pacientes.
                    </p>
                </div>
                <button className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-600 transition-colors">
                    <span className="material-symbols-outlined text-[20px]">person_add</span>
                    Nuevo Paciente
                </button>
            </div>

            {/* Filters Bar */}
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-surface-light dark:bg-surface-dark p-4 rounded-xl shadow-sm ring-1 ring-slate-200 dark:ring-slate-800">
                <div className="relative w-full sm:w-96">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                        <span className="material-symbols-outlined text-[20px]">search</span>
                    </div>
                    <input type="text" className="block w-full rounded-lg border-0 py-2 pl-10 pr-4 bg-slate-50 dark:bg-slate-800 text-text-main dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-primary sm:text-sm sm:leading-6" placeholder="Buscar pacientes por nombre, email o teléfono..." />
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                    <button className="flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-surface-dark px-4 py-2 text-sm font-medium text-secondary shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors w-full sm:w-auto justify-center">
                        <span className="material-symbols-outlined text-[20px]">filter_list</span>
                        Filtros
                    </button>
                </div>
            </div>

            {/* Patients Table */}
            <div className="flex flex-col rounded-2xl bg-surface-light shadow-sm ring-1 ring-slate-200 dark:bg-surface-dark dark:ring-slate-800 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 text-xs uppercase text-secondary dark:bg-slate-800/50 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                            <tr>
                                <th className="px-6 py-4 font-semibold tracking-wider">Nombre del Paciente</th>
                                <th className="px-6 py-4 font-semibold tracking-wider">Contacto</th>
                                <th className="px-6 py-4 font-semibold tracking-wider">Expediente Creado</th>
                                <th className="px-6 py-4 font-semibold tracking-wider">Última Visita</th>
                                <th className="px-6 py-4 font-semibold tracking-wider">Estado</th>
                                <th className="px-6 py-4 text-right font-semibold tracking-wider">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
                            {patients.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-8 text-center text-sm text-secondary dark:text-slate-400">
                                        No hay pacientes registrados aún.
                                    </td>
                                </tr>
                            ) : (
                                patients.map((patient) => (
                                    <tr key={patient.id} className="group hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                        <td className="whitespace-nowrap px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 font-bold text-primary uppercase">
                                                    {patient.firstName[0]}{patient.lastName[0]}
                                                </div>
                                                <div className="flex flex-col">
                                                    <Link href={`/patients/${patient.id}`} className="font-semibold text-text-main dark:text-white hover:text-primary transition-colors">
                                                        {patient.firstName} {patient.lastName}
                                                    </Link>
                                                    <span className="text-xs text-secondary dark:text-slate-500">#{patient.id.substring(0, 5)}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="whitespace-nowrap px-6 py-4">
                                            <div className="flex flex-col gap-1">
                                                <span className="text-text-main dark:text-slate-300 flex items-center gap-1.5"><span className="material-symbols-outlined text-[16px] text-slate-400">mail</span> {patient.email || 'N/A'}</span>
                                                <span className="text-xs text-secondary dark:text-slate-500 flex items-center gap-1.5"><span className="material-symbols-outlined text-[16px]">call</span> {patient.phone || 'N/A'}</span>
                                            </div>
                                        </td>
                                        <td className="whitespace-nowrap px-6 py-4 text-secondary dark:text-slate-400">
                                            {new Date(patient.createdAt).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })}
                                        </td>
                                        <td className="whitespace-nowrap px-6 py-4 text-slate-400 dark:text-slate-600 italic">
                                            --
                                        </td>
                                        <td className="whitespace-nowrap px-6 py-4">
                                            <span className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium ${patient.isActive
                                                ? 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-300'
                                                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                                }`}>
                                                {patient.isActive ? 'Activo' : 'Inactivo'}
                                            </span>
                                        </td>
                                        <td className="whitespace-nowrap px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2 text-secondary dark:text-slate-400">
                                                <Link href={`/patients/${patient.id}`} className="rounded-lg p-2 hover:bg-slate-100 hover:text-primary dark:hover:bg-slate-700 transition-colors" title="Ver Expediente">
                                                    <span className="material-symbols-outlined text-[20px]">visibility</span>
                                                </Link>
                                                <button className="rounded-lg p-2 hover:bg-slate-100 hover:text-primary dark:hover:bg-slate-700 transition-colors" title="Editar">
                                                    <span className="material-symbols-outlined text-[20px]">edit</span>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                {/* Pagination Placeholder */}
                <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 px-6 py-4">
                    <span className="text-sm text-secondary dark:text-slate-400">Mostrando {patients.length} pacientes</span>
                    <div className="flex items-center gap-2">
                        <button className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-400 dark:border-slate-700 disabled:opacity-50" disabled>
                            <span className="material-symbols-outlined text-[18px]">chevron_left</span>
                        </button>
                        <button className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-400 dark:border-slate-700 disabled:opacity-50" disabled>
                            <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
