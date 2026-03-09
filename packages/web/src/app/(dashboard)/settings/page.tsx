import { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Ajustes | Auris Pro',
    description: 'Ajustes del sistema',
};

export default function SettingsPage() {
    return (
        <div className="flex flex-col h-[calc(100vh-140px)] rounded-2xl bg-surface-light shadow-sm ring-1 ring-slate-200 dark:bg-surface-dark dark:ring-slate-800">
            <div className="flex items-center justify-center h-full flex-col gap-4 text-secondary dark:text-slate-400">
                <span className="material-symbols-outlined text-[48px] opacity-50">settings</span>
                <p className="font-medium text-lg">Módulo de Configuración (Próximamente)</p>
            </div>
        </div>
    );
}
