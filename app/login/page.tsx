"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { showToast } from "@/components/ToastProvider";

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const result = await signIn("credentials", {
                email,
                password,
                redirect: false,
            });

            if (result?.error) {
                showToast('error', result.error);
            } else if (result?.ok) {
                showToast('success', 'Login successful!');
                router.push('/admin');
                router.refresh();
            }
        } catch {
            showToast('error', 'An error occurred during login');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-[#06060a] text-slate-100 flex relative overflow-hidden" style={{ fontFamily: "'Inter', sans-serif" }}>
            
            {/* ─── Left Side: Visual Panel ─── */}
            <div className="hidden lg:flex flex-col justify-between w-[55%] relative p-12">
                {/* Ambient Glow */}
                <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[50%] rounded-full bg-indigo-600/10 blur-[160px] pointer-events-none" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-violet-600/8 blur-[140px] pointer-events-none" />
                
                {/* Logo */}
                <Link href="/" className="flex items-center gap-3 relative z-10">
                    <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 via-violet-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/25">
                        <span className="text-xl text-white font-black" style={{ fontFamily: "'Outfit', sans-serif" }}>S</span>
                    </div>
                    <span className="text-2xl font-bold tracking-tight text-white" style={{ fontFamily: "'Outfit', sans-serif" }}>
                        Store<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">Fleet</span>
                    </span>
                </Link>

                {/* Hero Visual */}
                <div className="flex-1 flex items-center justify-center relative z-10">
                    <div className="relative w-full max-w-lg">
                        <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/15 via-violet-500/15 to-pink-500/15 rounded-3xl blur-3xl" />
                        <div className="relative rounded-2xl overflow-hidden border border-white/[0.06]">
                            <Image
                                src="/images/dashboard-hero.png"
                                alt="StoreFleet Dashboard"
                                width={600}
                                height={400}
                                className="w-full h-auto"
                            />
                        </div>
                    </div>
                </div>

                {/* Bottom Tagline */}
                <div className="relative z-10">
                    <p className="text-sm text-slate-500 max-w-sm">
                        &ldquo;StoreFleet replaced our entire stack. We save $12K/mo and own everything.&rdquo;
                    </p>
                    <p className="text-xs text-slate-600 mt-2">— Sarah Chen, CTO at Meridian Commerce</p>
                </div>
            </div>

            {/* ─── Right Side: Login Form ─── */}
            <div className="flex-1 flex items-center justify-center p-6 lg:p-12 relative">
                {/* Subtle bg */}
                <div className="absolute inset-0 bg-[#08080e] lg:bg-white/[0.01]" />
                <div className="absolute inset-y-0 left-0 w-px bg-white/[0.04] hidden lg:block" />

                <div className="w-full max-w-sm relative z-10 space-y-8">
                    {/* Mobile Logo */}
                    <div className="lg:hidden text-center mb-4">
                        <Link href="/" className="inline-flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 via-violet-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/25">
                                <span className="text-xl text-white font-black" style={{ fontFamily: "'Outfit', sans-serif" }}>S</span>
                            </div>
                            <span className="text-2xl font-bold tracking-tight text-white" style={{ fontFamily: "'Outfit', sans-serif" }}>
                                Store<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">Fleet</span>
                            </span>
                        </Link>
                    </div>

                    {/* Header */}
                    <div>
                        <h1 className="text-2xl font-bold text-white tracking-tight mb-2" style={{ fontFamily: "'Outfit', sans-serif" }}>
                            Welcome back
                        </h1>
                        <p className="text-sm text-slate-500">Sign in to your administration panel</p>
                    </div>

                    {/* Google OAuth */}
                    <button
                        type="button"
                        onClick={() => signIn("google", { callbackUrl: `${window.location.origin}/admin` })}
                        disabled={isLoading}
                        className="w-full flex items-center justify-center gap-3 py-3.5 px-6 border border-white/[0.08] bg-white/[0.02] rounded-xl hover:bg-white/[0.06] hover:border-white/[0.12] transition-all font-medium text-slate-300 text-sm"
                    >
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                        </svg>
                        Continue with Google
                    </button>

                    {/* Divider */}
                    <div className="flex items-center gap-4">
                        <div className="flex-1 h-px bg-white/[0.06]" />
                        <span className="text-slate-600 text-xs font-medium uppercase tracking-wider">or</span>
                        <div className="flex-1 h-px bg-white/[0.06]" />
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label htmlFor="email" className="block text-xs font-medium text-slate-400 mb-2">
                                Email
                            </label>
                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="admin@example.com"
                                className="w-full px-4 py-3 bg-white/[0.03] border border-white/[0.08] rounded-xl text-white font-medium placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500/50 transition-all text-sm"
                                required
                                disabled={isLoading}
                            />
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-xs font-medium text-slate-400 mb-2">
                                Password
                            </label>
                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full px-4 py-3 bg-white/[0.03] border border-white/[0.08] rounded-xl text-white font-medium placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500/50 transition-all text-sm"
                                required
                                disabled={isLoading}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-3.5 bg-gradient-to-r from-indigo-500 to-violet-500 text-white font-semibold rounded-xl hover:from-indigo-400 hover:to-violet-400 shadow-lg shadow-indigo-500/20 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 text-sm"
                        >
                            {isLoading ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    Signing in...
                                </>
                            ) : (
                                'Sign In'
                            )}
                        </button>
                    </form>

                    {/* Magic Link */}
                    <button
                        type="button"
                        onClick={() => {
                            if (!email) {
                                showToast('error', 'Please enter your email first');
                                return;
                            }
                            signIn("email", { email, callbackUrl: "/admin" });
                        }}
                        disabled={isLoading}
                        className="w-full py-3 text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/5 rounded-xl transition-all text-xs font-medium"
                    >
                        ✨ Send me a magic sign-in link
                    </button>

                    {/* Demo Hint */}
                    <div className="pt-4 border-t border-white/[0.04]">
                        <p className="text-center text-xs text-slate-600">
                            Demo credentials:
                            <code className="ml-2 text-slate-500 bg-white/[0.03] px-2 py-1 rounded-md border border-white/[0.06] text-[11px]">
                                admin@example.com / password123
                            </code>
                        </p>
                    </div>

                    {/* Back Link */}
                    <div className="text-center">
                        <Link href="/" className="text-xs text-slate-500 hover:text-white font-medium inline-flex items-center gap-2 transition-colors">
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                            Back to Home
                        </Link>
                    </div>
                </div>
            </div>
        </main>
    );
}
