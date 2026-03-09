'use client';

import { usePathname } from 'next/navigation';
import { useAuthStore } from '../../store/auth.store';

const routeTitles: Record<string, { title: string; subtitle: string }> = {
    '/dashboard': { title: 'Dashboard', subtitle: 'Welcome back. Here is your daily overview.' },
    '/calendar': { title: 'Appointments', subtitle: 'Manage your daily schedule and upcoming visits.' },
    '/patients': { title: 'Patients', subtitle: 'Directory of your registered patients.' },
    '/messages': { title: 'Messages', subtitle: 'Check your unread communications.' },
    '/records': { title: 'Records', subtitle: 'Medical records and shared files.' },
    '/settings': { title: 'Settings', subtitle: 'Manage your system preferences.' },
};

export function Header() {
    const user = useAuthStore((state) => state.user);
    const pathname = usePathname();

    // Support dynamic paths like /patients/1 by matching the base path
    const basePath = '/' + pathname.split('/')[1];
    const currentRoute = routeTitles[pathname] || routeTitles[basePath] || { title: 'Auris Pro', subtitle: 'Healthcare Management' };

    return (
        <header className="sticky top-0 z-50 flex items-center justify-between border-b border-slate-200 bg-white/80 dark:bg-background-dark/80 backdrop-blur-md px-6 py-3 lg:px-12">
            <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-accent-lilac to-accent-gold text-white shadow-lg">
                    <span className="material-symbols-outlined">health_metrics</span>
                </div>
                <h2 className="text-xl font-extrabold tracking-tight text-primary">Auris</h2>
            </div>

            <div className="hidden md:flex flex-1 justify-center max-w-md mx-8">
                <div className="relative w-full">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
                    <input
                        className="w-full rounded-full border-none bg-slate-100 dark:bg-slate-800 py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-primary/50"
                        placeholder="Search patients, records, or labs..."
                        type="text"
                    />
                </div>
            </div>

            <div className="flex items-center gap-3">
                <button className="relative flex h-10 w-10 items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                    <span className="material-symbols-outlined text-slate-600 dark:text-slate-300">notifications</span>
                    <span className="absolute top-2 right-2 flex h-2 w-2 rounded-full bg-accent-gold" style={{ backgroundColor: '#daa60b' }}></span>
                </button>
                <button className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                    <span className="material-symbols-outlined text-slate-600 dark:text-slate-300">settings</span>
                </button>
                <div className="h-10 w-10 rounded-full border-2 border-accent-lilac p-0.5 overflow-hidden flex items-center justify-center bg-primary/10 text-primary font-bold">
                    {user?.firstName?.[0] || 'A'}
                </div>
            </div>
        </header>
    );
}
