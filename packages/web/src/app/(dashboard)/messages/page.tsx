'use client';

import { useEffect, useState } from 'react';
import api from '../../../lib/api';

interface MessageSender {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
}

interface Message {
    id: string;
    subject: string;
    body: string;
    isRead: boolean;
    createdAt: string;
    sender: MessageSender;
}

export default function MessagesPage() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'unread'>('all');

    useEffect(() => {
        const fetchMessages = async () => {
            try {
                const res = await api.get('/api/messages');
                setMessages(res.data);
            } catch (err) {
                console.error('Error fetching messages:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchMessages();
    }, []);

    const handleSelect = async (msg: Message) => {
        setSelectedMessage(msg);
        if (!msg.isRead) {
            try {
                await api.patch(`/api/messages/${msg.id}/read`);
                setMessages((prev) =>
                    prev.map((m) => (m.id === msg.id ? { ...m, isRead: true } : m))
                );
            } catch (err) {
                console.error('Error marking as read:', err);
            }
        }
    };

    const filtered = filter === 'unread' ? messages.filter((m) => !m.isRead) : messages;
    const unreadCount = messages.filter((m) => !m.isRead).length;

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        const now = new Date();
        const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays === 0) return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        if (diffDays === 1) return 'Ayer';
        return date.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
    };

    return (
        <div className="flex flex-col h-[calc(100vh-140px)]">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white">
                        Mensajes
                    </h1>
                    <p className="text-sm text-slate-500 mt-0.5">
                        {unreadCount > 0 ? `${unreadCount} sin leer` : 'Todo al día'}
                    </p>
                </div>
                <div className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-1">
                    <button
                        onClick={() => setFilter('all')}
                        className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${filter === 'all' ? 'bg-primary text-white shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}
                    >
                        Todos
                    </button>
                    <button
                        onClick={() => setFilter('unread')}
                        className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-1.5 ${filter === 'unread' ? 'bg-primary text-white shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}
                    >
                        Sin Leer
                        {unreadCount > 0 && (
                            <span className={`text-[10px] font-bold rounded-full px-1.5 py-0.5 ${filter === 'unread' ? 'bg-white/30' : 'bg-primary text-white'}`}>
                                {unreadCount}
                            </span>
                        )}
                    </button>
                </div>
            </div>

            {/* Two-panel layout */}
            <div className="flex flex-1 gap-4 overflow-hidden">
                {/* Messages List Panel */}
                <div className="w-80 flex-shrink-0 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-y-auto">
                    {loading ? (
                        <div className="flex items-center justify-center h-full text-slate-400">
                            <div className="flex flex-col items-center gap-3">
                                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
                                <span className="text-sm">Cargando...</span>
                            </div>
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full gap-4 text-slate-400 p-6">
                            <span className="material-symbols-outlined text-[48px] opacity-40">mark_email_read</span>
                            <p className="text-sm font-medium text-center">
                                {filter === 'unread' ? 'No tienes mensajes sin leer 🎉' : 'Bandeja de entrada vacía'}
                            </p>
                        </div>
                    ) : (
                        filtered.map((msg) => (
                            <button
                                key={msg.id}
                                onClick={() => handleSelect(msg)}
                                className={`w-full text-left p-4 border-b border-slate-100 dark:border-slate-800 transition-all hover:bg-slate-50 dark:hover:bg-slate-800/50 ${selectedMessage?.id === msg.id ? 'bg-primary/5 border-l-4 border-l-primary' : ''}`}
                            >
                                <div className="flex items-start justify-between gap-2 mb-1">
                                    <div className="flex items-center gap-2 min-w-0">
                                        {!msg.isRead && (
                                            <span className="h-2 w-2 flex-shrink-0 rounded-full bg-primary mt-1"></span>
                                        )}
                                        <p className={`text-sm truncate ${!msg.isRead ? 'font-bold text-slate-900 dark:text-white' : 'font-medium text-slate-700 dark:text-slate-300'}`}>
                                            Dr(a). {msg.sender.firstName} {msg.sender.lastName}
                                        </p>
                                    </div>
                                    <span className="text-[11px] text-slate-400 flex-shrink-0">{formatDate(msg.createdAt)}</span>
                                </div>
                                <p className={`text-sm mb-1 ${!msg.isRead ? 'font-semibold text-slate-800 dark:text-slate-100' : 'text-slate-600 dark:text-slate-400'}`}>
                                    {msg.subject}
                                </p>
                                <p className="text-xs text-slate-400 truncate">{msg.body}</p>
                            </button>
                        ))
                    )}
                </div>

                {/* Message Reader Panel */}
                <div className="flex-1 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">
                    {selectedMessage ? (
                        <>
                            {/* Message Header */}
                            <div className="p-6 border-b border-slate-100 dark:border-slate-800">
                                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mb-2">
                                    {selectedMessage.subject}
                                </h2>
                                <div className="flex items-center gap-3">
                                    <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                                        {selectedMessage.sender.firstName[0]}{selectedMessage.sender.lastName[0]}
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                                            Dr(a). {selectedMessage.sender.firstName} {selectedMessage.sender.lastName}
                                        </p>
                                        <p className="text-xs text-slate-400">{selectedMessage.sender.email}</p>
                                    </div>
                                    <span className="ml-auto text-xs text-slate-400">
                                        {new Date(selectedMessage.createdAt).toLocaleDateString('es-MX', {
                                            weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
                                            hour: '2-digit', minute: '2-digit'
                                        })}
                                    </span>
                                </div>
                            </div>

                            {/* Message Body */}
                            <div className="flex-1 p-6 overflow-y-auto">
                                <div className="prose prose-sm dark:prose-invert max-w-none text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                                    {selectedMessage.body}
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex gap-3">
                                <button className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20">
                                    <span className="material-symbols-outlined text-[18px]">reply</span>
                                    Responder
                                </button>
                                <button className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-sm font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                                    <span className="material-symbols-outlined text-[18px]">forward</span>
                                    Reenviar
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full gap-4 text-slate-400">
                            <span className="material-symbols-outlined text-[64px] opacity-20">inbox</span>
                            <p className="font-medium text-slate-500">Selecciona un mensaje para leerlo</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
