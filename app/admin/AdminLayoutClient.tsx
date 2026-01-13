"use client";

import { useState, ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import ToastProvider from "@/components/ToastProvider";
import { TenantProvider } from "@/contexts/TenantContext";
import TenantSelector from "@/components/TenantSelector";

interface AdminLayoutClientProps {
    children: ReactNode;
    allTenants: any[];
}

export default function AdminLayoutClient({ children, allTenants }: AdminLayoutClientProps) {
    const pathname = usePathname();
    const { data: session, status } = useSession();
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [showUserMenu, setShowUserMenu] = useState(false);

    // Show loading state
    if (status === "loading") {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-slate-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-sm font-700 text-slate-400 uppercase tracking-wider">Loading...</p>
                </div>
            </div>
        );
    }

    const handleLogout = async () => {
        await signOut({ callbackUrl: '/login' });
    };

    const menuItems = [
        {
            category: "Overview",
            items: [
                { name: "Dashboard", href: "/admin", icon: "🏠", gradient: "gradient-blue" },
                { name: "Analytics", href: "/admin/analytics", icon: "📊", gradient: "gradient-purple" },
            ]
        },
        {
            category: "Commerce",
            items: [
                { name: "Products", href: "/admin/products", icon: "📦", gradient: "gradient-orange" },
                { name: "AI Studio", href: "/admin/ai-studio", icon: "🪄", gradient: "gradient-primary" },
                { name: "Categories", href: "/admin/categories", icon: "📁", gradient: "gradient-emerald" },
                { name: "Orders", href: "/admin/orders", icon: "🛒", gradient: "gradient-purple" },
                { name: "Customers", href: "/admin/customers", icon: "👥", gradient: "gradient-orange" },
            ]
        },
        {
            category: "Configuration",
            items: [
                { name: "Themes", href: "/admin/themes", icon: "🎨", gradient: "gradient-purple" },
                { name: "Settings", href: "/admin/settings", icon: "⚙️", gradient: "from-slate-400 to-slate-600" },
            ]
        },
        {
            category: "Platform",
            items: [
                { name: "All Tenants", href: "/admin/tenants", icon: "🏢", gradient: "gradient-blue" },
                { name: "AI Configuration", href: "/admin/platform/ai", icon: "🪄", gradient: "gradient-purple" },
            ]
        }
    ];

    const isActive = (href: string) => {
        if (href === "/admin") return pathname === href;
        return pathname.startsWith(href);
    };

    return (
        <TenantProvider initialTenants={allTenants}>
            <div className="min-h-screen pattern-bg">
                {/* Sidebar */}
                <aside className={`fixed left-0 top-0 h-screen bg-gradient-to-b from-white to-slate-50 border-r border-slate-200 transition-all duration-500 z-50 ${sidebarCollapsed ? 'w-20' : 'w-72'}`}>
                    {/* Logo */}
                    <div className="h-20 flex items-center justify-between px-6 border-b border-slate-200">
                        {!sidebarCollapsed && (
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-icon">
                                    <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                    </svg>
                                </div>
                                <div>
                                    <h1 className="text-lg font-800 text-slate-800">MetaStore</h1>
                                    <p className="text-[10px] text-slate-500 font-600 uppercase tracking-wider">CMS Panel</p>
                                </div>
                            </div>
                        )}
                        <button
                            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                            className="w-9 h-9 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-all text-slate-600"
                        >
                            <span>{sidebarCollapsed ? "→" : "←"}</span>
                        </button>
                    </div>

                    {/* Navigation */}
                    <nav className="p-4 space-y-6 overflow-y-auto h-[calc(100vh-10rem)]">
                        {menuItems.map((section, idx) => {
                            // Filter items based on role
                            const visibleItems = section.items.filter(item => {
                                if (item.name === "AI Configuration" || item.name === "All Tenants") {
                                    return session?.user?.role === "SUPER_ADMIN";
                                }
                                return true;
                            });

                            if (visibleItems.length === 0) return null;

                            return (
                                <div key={idx}>
                                    {!sidebarCollapsed && (
                                        <h3 className="text-[11px] font-700 text-slate-400 uppercase tracking-wider mb-3 px-3">{section.category}</h3>
                                    )}
                                    <div className="space-y-1">
                                        {visibleItems.map((item) => (
                                            <Link
                                                key={item.href}
                                                href={item.href}
                                                className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${isActive(item.href) ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                                                    }`}
                                            >
                                                {isActive(item.href) && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 gradient-primary rounded-r" />}
                                                <span className="text-2xl">{item.icon}</span>
                                                {!sidebarCollapsed && <span className="font-600 text-sm">{item.name}</span>}
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </nav>
                </aside>

                {/* Main Content */}
                <div className={`transition-all duration-500 ${sidebarCollapsed ? 'ml-20' : 'ml-72'}`}>
                    {/* Top Bar */}
                    <header className="h-20 glass border-b border-slate-200/50 sticky top-0 z-40">
                        <div className="h-full px-8 flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-800 text-slate-800">
                                    {menuItems.flatMap(s => s.items).find(i => isActive(i.href))?.name || 'Dashboard'}
                                </h2>
                                <p className="text-xs text-slate-500 font-500 mt-0.5">Manage your store with precision</p>
                            </div>

                            <div className="flex items-center gap-4">
                                {/* Tenant Selector */}
                                <TenantSelector />

                                {/* View Store */}
                                <Link
                                    href="/"
                                    className="px-5 py-2.5 gradient-primary text-white font-700 rounded-xl shadow-primary btn-hover text-sm flex items-center gap-2"
                                >
                                    <span>🌐</span>
                                    View Platform
                                </Link>

                                {/* User Menu */}
                                <div className="relative">
                                    <button
                                        onClick={() => setShowUserMenu(!showUserMenu)}
                                        className="flex items-center gap-3 px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all"
                                    >
                                        <div className="text-right">
                                            <p className="text-sm font-700 text-slate-800 leading-none">{session?.user?.name || 'User'}</p>
                                            <p className="text-[10px] text-slate-500 font-600 uppercase mt-0.5">{session?.user?.role || 'Admin'}</p>
                                        </div>
                                        <span className={`transition-transform ${showUserMenu ? 'rotate-180' : ''}`}>▼</span>
                                    </button>

                                    {showUserMenu && (
                                        <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-card-hover border border-slate-200 py-2 z-50">
                                            <div className="px-4 py-3 border-b border-slate-100">
                                                <p className="text-sm font-700 text-slate-800">{session?.user?.name}</p>
                                                <p className="text-xs text-slate-500 font-500">{session?.user?.email}</p>
                                            </div>
                                            <div className="py-2">
                                                <button
                                                    onClick={handleLogout}
                                                    className="w-full px-4 py-2 text-left text-sm font-600 text-rose-600 hover:bg-rose-50 transition-colors flex items-center gap-2"
                                                >
                                                    <span>🚪</span>
                                                    Logout
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </header>

                    {/* Page Content */}
                    <main className="p-8">
                        {children}
                    </main>
                </div>

                <ToastProvider />
            </div>
        </TenantProvider>
    );
}
