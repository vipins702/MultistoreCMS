"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminNotFound() {
    const router = useRouter();

    useEffect(() => {
        // Auto-redirect after 5 seconds to give user a chance to see the error
        const timer = setTimeout(() => {
            router.push("/admin");
        }, 5000);
        return () => clearTimeout(timer);
    }, [router]);

    return (
        <div className="min-h-[70vh] flex items-center justify-center p-6">
            <div className="max-w-md w-full text-center space-y-8 animate-in fade-in zoom-in duration-500">
                <div className="relative">
                    <div className="text-[150px] font-black text-slate-100 leading-none select-none">404</div>
                    <div className="absolute inset-0 flex items-center justify-center mt-8">
                        <span className="text-6xl">🛸</span>
                    </div>
                </div>

                <div className="space-y-4">
                    <h1 className="text-2xl font-900 text-slate-900 uppercase tracking-tighter">Coordinates Lost</h1>
                    <p className="text-slate-500 font-500 text-sm leading-relaxed">
                        The requested terminal node is unavailable or has been decommissioned.
                        Redirecting to Command Central in 5 seconds...
                    </p>
                </div>

                <div className="pt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
                    <Link
                        href="/admin"
                        className="w-full sm:w-auto px-8 py-4 bg-indigo-600 text-white font-900 rounded-2xl shadow-xl shadow-indigo-100 hover:bg-indigo-700 hover:scale-105 active:scale-95 transition-all text-xs uppercase tracking-widest"
                    >
                        🏠 Return to Dashboard
                    </Link>
                    <button
                        onClick={() => window.history.back()}
                        className="w-full sm:w-auto px-8 py-4 bg-slate-100 text-slate-600 font-900 rounded-2xl hover:bg-slate-200 transition-all text-xs uppercase tracking-widest"
                    >
                        ← Previous Node
                    </button>
                </div>
            </div>
        </div>
    );
}
