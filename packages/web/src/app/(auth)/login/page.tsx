import { LoginForm } from '@/components/auth/login-form';
import Link from 'next/link';

export default function LoginPage() {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
            <div className="w-full max-w-md space-y-8">
                <div className="text-center">
                    <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                        MediSync Pro
                    </h1>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                        Inicia sesión para gestionar tu práctica médica
                    </p>
                </div>
                <div className="rounded-xl bg-white p-8 shadow-lg dark:bg-gray-800 border border-gray-100 dark:border-gray-700">
                    <LoginForm />
                </div>
                <p className="text-center text-sm text-gray-600 dark:text-gray-400">
                    ¿No tienes cuenta?{' '}
                    <Link href="/register" className="font-medium text-primary hover:text-blue-500">
                        Regístrate aquí
                    </Link>
                </p>
            </div>
        </div>
    );
}
