"use client";

import Link from "next/link";

export default function GlobalNotFound() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6 font-sans">
            <div className="max-w-md w-full text-center space-y-8 animate-in fade-in duration-700">
                <div className="relative">
                    <div className="text-[120px] font-black text-slate-100 leading-none select-none">404</div>
                    <div className="absolute inset-0 flex items-center justify-center mt-4">
                        <span className="text-6xl animate-bounce">📦</span>
                    </div>
                </div>

                <div className="space-y-4 px-4">
                    <h1 className="text-3xl font-800 text-slate-900 tracking-tight">Oops! Page not found.</h1>
                    <p className="text-slate-500 font-medium">
                        The page you're looking for doesn't exist or has been moved.
                    </p>
                </div>

                <div className="pt-6">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 px-8 py-4 bg-indigo-600 text-white font-bold rounded-2xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 hover:-translate-y-1 transition-all"
                    >
                        Go back home
                    </Link>
                </div>
            </div>
        </div>
    );
}
