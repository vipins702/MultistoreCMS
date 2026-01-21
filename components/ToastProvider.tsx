"use client";

import { Toaster, toast } from 'react-hot-toast';

export function showToast(type: 'success' | 'error' | 'loading' | 'info', message: string, toastId?: string) {
    const options = {
        duration: 4000,
        position: 'top-right' as const,
        id: toastId,
        style: {
            background: '#fff',
            color: '#1e293b',
            padding: '16px 24px',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: '600',
            boxShadow: '0 4px 20px rgba(0,0,0,0.1), 0 8px 32px rgba(0,0,0,0.06)',
        },
    };

    switch (type) {
        case 'success':
            return toast.success(message, {
                ...options,
                icon: '✓',
                style: { ...options.style, borderLeft: '4px solid #10b981' },
            });
        case 'error':
            return toast.error(message, {
                ...options,
                icon: '✕',
                style: { ...options.style, borderLeft: '4px solid #ef4444' },
            });
        case 'loading':
            return toast.loading(message, options);
        case 'info':
        default:
            return toast(message, {
                ...options,
                icon: 'ℹ',
                style: { ...options.style, borderLeft: '4px solid #6366f1' },
            });
    }
}

export function ToastProvider() {
    return (
        <Toaster
            position="top-right"
            reverseOrder={false}
            gutter={8}
            toastOptions={{
                className: 'toast-notification',
                duration: 4000,
            }}
        />
    );
}

export default ToastProvider;
