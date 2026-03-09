'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { cn } from '../../lib/utils';
import { useAuthStore } from '../../store/auth.store';

const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: 'dashboard' },
    { name: 'Citas', href: '/calendar', icon: 'calendar_month' },
    { name: 'Pacientes', href: '/patients', icon: 'group' },
    { name: 'Mensajes', href: '/messages', icon: 'chat_bubble' },
    { name: 'Expedientes', href: '/records', icon: 'folder_shared' },
];

export function Sidebar() {
    const pathname = usePathname();
    const logout = useAuthStore((state) => state.logout);

    return (
        <aside className="hidden lg:flex w-64 flex-col border-r border-slate-200 bg-white dark:bg-background-dark p-6 gap-8 h-full overflow-y-auto">
            {/* Logo Section */}
            <div className="flex items-center gap-3 px-2">
                <div className="relative h-10 w-10 overflow-hidden rounded-xl bg-primary/10 flex items-center justify-center p-2 shadow-sm border border-primary/20">
                    <Image src="/logo.png" alt="Auris Logo" fill className="object-contain" priority />
                </div>
                <div className="flex flex-col">
                    <span className="text-xl font-black tracking-tight text-slate-900 dark:text-white leading-none">Auris</span>
                    <span className="text-[10px] font-bold text-primary uppercase tracking-widest leading-tight">Pro</span>
                </div>
            </div>

            <div className="flex flex-col gap-2">
                <p className="px-3 text-xs font-bold uppercase tracking-wider text-slate-400">Menú Principal</p>
                <nav className="flex flex-col gap-1">
                    {navigation.map((item) => {
                        const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={cn(
                                    'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all',
                                    isActive
                                        ? 'bg-primary text-white shadow-md shadow-primary/20'
                                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                                )}
                            >
                                <span className="material-symbols-outlined text-[22px]">{item.icon}</span>
                                <span className="font-medium text-sm">{item.name}</span>
                            </Link>
                        );
                    })}
                </nav>
            </div>

            <div className="mt-auto flex flex-col gap-4">
                <div className="p-4 rounded-xl bg-gradient-to-br from-[#b19cd9]/10 to-primary/10 border border-primary/10">
                    <p className="text-xs font-bold text-primary mb-1">Auris Premium</p>
                    <p className="text-[11px] text-slate-500 mb-3">Diagnóstico IA activo actualmente.</p>
                    <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                        <div className="h-full bg-primary w-3/4 rounded-full"></div>
                    </div>
                </div>

                {/* Bottom Actions */}
                <div className="flex flex-col gap-2">
                    <Link
                        href="/settings"
                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all font-medium text-sm"
                    >
                        <span className="material-symbols-outlined text-[22px]">settings</span>
                        <span>Configuración</span>
                    </Link>
                    <button
                        onClick={() => logout()}
                        className="flex w-full items-center gap-3 px-3 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-400 transition-all hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20 dark:hover:text-red-400 rounded-lg"
                    >
                        <span className="material-symbols-outlined text-[22px]">logout</span>
                        <span>Cerrar sesión</span>
                    </button>
                </div>
            </div>
        </aside>
    );
}
