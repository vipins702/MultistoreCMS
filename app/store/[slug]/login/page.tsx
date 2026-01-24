"use client";

import { useState, useEffect } from "react";
import { signIn } from "next-auth/react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";

export default function CustomerLoginPage() {
    const params = useParams();
    const searchParams = useSearchParams();
    const slug = params.slug as string;
    const callbackUrl = searchParams.get("callbackUrl") || `/store/${slug}`;
    const verifyMessage = searchParams.get("verify");
    const errorMessage = searchParams.get("error");

    const [mode, setMode] = useState<"login" | "magic" | "register">("login");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [googleClientId, setGoogleClientId] = useState("");
    const [isConfigLoading, setIsConfigLoading] = useState(true);

    // Fetch public config on mount
    useEffect(() => {
        setIsConfigLoading(true);
        fetch("/api/config/public")
            .then(res => res.json())
            .then(data => {
                if (data.googleClientId) {
                    console.log("✅ [Auth Config] Google Client ID loaded");
                    setGoogleClientId(data.googleClientId);
                } else {
                    console.warn("⚠️ [Auth Config] Google Client ID is missing in public config!");
                    // Check if it's in env as fallback (might work in some environments)
                    const envId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
                    if (envId) {
                        console.log("ℹ️ [Auth Config] Using NEXT_PUBLIC_GOOGLE_CLIENT_ID fallback");
                        setGoogleClientId(envId);
                    }
                }
            })
            .catch(err => {
                console.error("❌ [Auth Config] Failed to fetch config:", err);
            })
            .finally(() => {
                setIsConfigLoading(false);
            });
    }, []);


    const handleCredentialsLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        try {
            // Use our custom login API instead of NextAuth
            const res = await fetch("/api/auth/customer/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password, tenantSlug: slug }),
            });

            const data = await res.json();

            if (data.success) {
                window.location.href = callbackUrl;
            } else {
                setMessage(data.error || "Login failed");
            }
        } catch (error: any) {
            setMessage(error.message || "Login failed");
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleLogin = () => {
        if (!googleClientId) {
            setMessage("Google login is not configured. Please try again.");
            return;
        }

        // Custom Google OAuth flow for customers
        // Create state with tenant info for callback
        const redirectUri = `${window.location.origin}/api/auth/customer/google/callback`;
        const state = btoa(JSON.stringify({
            tenantSlug: slug,
            callbackUrl: callbackUrl,
            redirectUri: redirectUri,
        }));


        const googleAuthUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
        googleAuthUrl.searchParams.set("client_id", googleClientId);
        googleAuthUrl.searchParams.set("redirect_uri", `${window.location.origin}/api/auth/customer/google/callback`);
        googleAuthUrl.searchParams.set("response_type", "code");
        googleAuthUrl.searchParams.set("scope", "openid email profile");
        googleAuthUrl.searchParams.set("state", state);
        googleAuthUrl.searchParams.set("access_type", "offline");
        googleAuthUrl.searchParams.set("prompt", "select_account");

        window.location.href = googleAuthUrl.toString();
    };

    const handleMagicLinkRequest = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        try {
            const res = await fetch("/api/auth/customer/magic-link", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, tenantSlug: slug, callbackUrl }),
            });

            const data = await res.json();

            if (data.success) {
                setMessage("✨ Check your email for a magic sign-in link!");
            } else {
                setMessage(data.error || "Failed to send magic link");
            }
        } catch (error: any) {
            setMessage(error.message || "Failed to send magic link");
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        try {
            const res = await fetch("/api/auth/customer/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password, name, tenantSlug: slug }),
            });

            const data = await res.json();

            if (data.success) {
                // Auto-login after registration
                const result = await signIn("credentials", {
                    email,
                    password,
                    tenantSlug: slug,
                    redirect: false,
                });

                if (!result?.error) {
                    window.location.href = callbackUrl;
                } else {
                    setMessage("Account created! Please log in.");
                    setMode("login");
                }
            } else {
                setMessage(data.error || "Registration failed");
            }
        } catch (error: any) {
            setMessage(error.message || "Registration failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-6">
            <div className="w-full max-w-md">
                {/* Logo / Header */}
                <div className="text-center mb-8">
                    <Link href={`/store/${slug}`} className="inline-block">
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                            Welcome Back
                        </h1>
                    </Link>
                    <p className="text-slate-500 mt-2">
                        Sign in to your account to continue shopping
                    </p>
                </div>

                {/* Alerts */}
                {verifyMessage && (
                    <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-2xl text-green-700 text-center">
                        ✨ Check your email for a magic sign-in link!
                    </div>
                )}

                {errorMessage && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl text-red-600 text-center">
                        {errorMessage}
                    </div>
                )}

                {message && (
                    <div className={`mb-6 p-4 rounded-2xl text-center ${message.includes("✨")
                        ? "bg-green-50 border border-green-200 text-green-700"
                        : "bg-red-50 border border-red-200 text-red-600"
                        }`}>
                        {message}
                    </div>
                )}

                {/* Main Card */}
                <div className="bg-white rounded-3xl shadow-2xl shadow-slate-200/50 p-8">
                    {/* Google Sign In */}
                    <button
                        onClick={handleGoogleLogin}
                        disabled={isConfigLoading}
                        className="w-full flex items-center justify-center gap-3 py-4 px-6 border-2 border-slate-200 rounded-2xl hover:border-slate-300 hover:bg-slate-50 transition-all font-semibold text-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isConfigLoading ? (
                            <div className="w-5 h-5 border-2 border-slate-300 border-t-slate-600 rounded-full animate-spin" />
                        ) : (
                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                            </svg>
                        )}
                        {isConfigLoading ? "Connecting to Google..." : "Continue with Google"}
                    </button>


                    <div className="flex items-center gap-4 my-6">
                        <div className="flex-1 h-px bg-slate-200" />
                        <span className="text-slate-400 text-sm font-medium">or</span>
                        <div className="flex-1 h-px bg-slate-200" />
                    </div>

                    {/* Mode Tabs */}
                    <div className="flex rounded-xl bg-slate-100 p-1 mb-6">
                        <button
                            onClick={() => setMode("login")}
                            className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${mode === "login"
                                ? "bg-white shadow-sm text-slate-900"
                                : "text-slate-500 hover:text-slate-700"
                                }`}
                        >
                            Password
                        </button>
                        <button
                            onClick={() => setMode("magic")}
                            className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${mode === "magic"
                                ? "bg-white shadow-sm text-slate-900"
                                : "text-slate-500 hover:text-slate-700"
                                }`}
                        >
                            Magic Link
                        </button>
                        <button
                            onClick={() => setMode("register")}
                            className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${mode === "register"
                                ? "bg-white shadow-sm text-slate-900"
                                : "text-slate-500 hover:text-slate-700"
                                }`}
                        >
                            Register
                        </button>
                    </div>

                    {/* Login Form */}
                    {mode === "login" && (
                        <form onSubmit={handleCredentialsLogin} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    className="w-full px-4 py-3.5 bg-slate-50 border-2 border-transparent rounded-xl focus:border-indigo-500 focus:bg-white focus:outline-none transition-all font-medium"
                                    placeholder="you@example.com"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                                    Password
                                </label>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    className="w-full px-4 py-3.5 bg-slate-50 border-2 border-transparent rounded-xl focus:border-indigo-500 focus:bg-white focus:outline-none transition-all font-medium"
                                    placeholder="••••••••"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-4 bg-slate-900 text-white font-bold rounded-xl hover:bg-indigo-600 disabled:opacity-50 transition-all shadow-lg shadow-slate-900/20"
                            >
                                {loading ? "Signing in..." : "Sign In"}
                            </button>
                        </form>
                    )}

                    {/* Magic Link Form */}
                    {mode === "magic" && (
                        <form onSubmit={handleMagicLinkRequest} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    className="w-full px-4 py-3.5 bg-slate-50 border-2 border-transparent rounded-xl focus:border-indigo-500 focus:bg-white focus:outline-none transition-all font-medium"
                                    placeholder="you@example.com"
                                />
                            </div>
                            <p className="text-sm text-slate-500">
                                We'll email you a magic link for password-free sign in.
                            </p>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-4 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-lg shadow-indigo-600/20"
                            >
                                {loading ? "Sending..." : "Send Magic Link ✨"}
                            </button>
                        </form>
                    )}

                    {/* Register Form */}
                    {mode === "register" && (
                        <form onSubmit={handleRegister} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                                    Name
                                </label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                    className="w-full px-4 py-3.5 bg-slate-50 border-2 border-transparent rounded-xl focus:border-indigo-500 focus:bg-white focus:outline-none transition-all font-medium"
                                    placeholder="Your Name"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    className="w-full px-4 py-3.5 bg-slate-50 border-2 border-transparent rounded-xl focus:border-indigo-500 focus:bg-white focus:outline-none transition-all font-medium"
                                    placeholder="you@example.com"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                                    Password
                                </label>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    minLength={6}
                                    className="w-full px-4 py-3.5 bg-slate-50 border-2 border-transparent rounded-xl focus:border-indigo-500 focus:bg-white focus:outline-none transition-all font-medium"
                                    placeholder="••••••••"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-4 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 disabled:opacity-50 transition-all shadow-lg shadow-emerald-600/20"
                            >
                                {loading ? "Creating account..." : "Create Account"}
                            </button>
                        </form>
                    )}
                </div>

                {/* Back to Store */}
                <div className="text-center mt-6">
                    <Link
                        href={`/store/${slug}`}
                        className="text-slate-500 hover:text-slate-700 font-medium transition-colors"
                    >
                        ← Back to Store
                    </Link>
                </div>
            </div>
        </div>
    );
}
