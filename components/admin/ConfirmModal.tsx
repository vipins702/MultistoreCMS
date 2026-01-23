"use client";

import { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';

interface ConfirmModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText?: string;
    confirmColor?: 'danger' | 'primary';
    isLoading?: boolean;
}

export default function ConfirmModal({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = 'Confirm',
    confirmColor = 'primary',
    isLoading = false,
}: ConfirmModalProps) {
    const handleConfirm = () => {
        onConfirm();
        if (!isLoading) {
            onClose();
        }
    };

    return (
        <Transition.Root show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-50" onClose={onClose}>
                <Transition.Child
                    as={Fragment}
                    enter="ease-out duration-200"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-150"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity" />
                </Transition.Child>

                <div className="fixed inset-0 z-10 overflow-y-auto">
                    <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
                        <Transition.Child
                            as={Fragment}
                            enter="ease-out duration-200"
                            enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                            enterTo="opacity-100 translate-y-0 sm:scale-100"
                            leave="ease-in duration-150"
                            leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                            leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                        >
                            <Dialog.Panel className="relative transform overflow-hidden rounded-[2.5rem] bg-[var(--admin-bg-surface)] p-10 text-left shadow-2xl transition-all sm:my-8 sm:w-full sm:max-w-md border border-[var(--admin-border)]">
                                <div className="absolute inset-0 bg-gradient-to-br from-[var(--admin-primary)]/5 via-transparent to-transparent opacity-50" />
                                <div className="relative">
                                    {/* Icon */}
                                    <div className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${confirmColor === 'danger'
                                        ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20 shadow-[0_0_20px_rgba(244,63,94,0.2)]'
                                        : 'bg-[var(--admin-primary)]/10 text-[var(--admin-primary)] border border-[var(--admin-primary)]/20 shadow-glow'
                                        }`}>
                                        {confirmColor === 'danger' ? (
                                            <span className="text-2xl">⚠️</span>
                                        ) : (
                                            <span className="text-2xl">🛡️</span>
                                        )}
                                    </div>

                                    {/* Content */}
                                    <div className="mt-8 text-center px-4">
                                        <Dialog.Title as="h3" className="text-xl font-black text-[var(--admin-text-primary)] mb-3 tracking-tight uppercase italic">
                                            {title}
                                        </Dialog.Title>
                                        <div className="mt-2">
                                            <p className="text-[10px] text-[var(--admin-text-muted)] font-black uppercase tracking-widest leading-relaxed opacity-60">
                                                {message}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="mt-10 flex gap-3 relative">
                                    <button
                                        type="button"
                                        className="flex-1 px-6 py-4 bg-[var(--admin-border)]/20 text-[var(--admin-text-muted)] font-black text-[10px] uppercase tracking-[0.2em] rounded-xl hover:text-[var(--admin-text-primary)] hover:bg-[var(--admin-border)]/40 transition-all disabled:opacity-50"
                                        onClick={onClose}
                                        disabled={isLoading}
                                    >
                                        Abort
                                    </button>
                                    <button
                                        type="button"
                                        className={`flex-1 px-6 py-4 text-white font-black text-[10px] uppercase tracking-[0.2em] rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2 ${confirmColor === 'danger'
                                            ? 'bg-rose-500 hover:bg-rose-600 shadow-lg shadow-rose-500/20'
                                            : 'bg-[var(--admin-primary)] hover:opacity-90 shadow-glow'
                                            }`}
                                        onClick={handleConfirm}
                                        disabled={isLoading}
                                    >
                                        {isLoading ? (
                                            <>
                                                <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                                Processing
                                            </>
                                        ) : (
                                            confirmText
                                        )}
                                    </button>
                                </div>
                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </div>
            </Dialog>
        </Transition.Root>
    );
}
