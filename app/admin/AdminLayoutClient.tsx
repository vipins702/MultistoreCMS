"use client";

import { useState, ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useTenant } from "@/contexts/TenantContext";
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
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    const { selectedTenantId, allTenants: contextTenants } = useTenant();
    const selectedTenant = contextTenants.find(t => t.id === selectedTenantId) || allTenants.find(t => t.id === selectedTenantId);

    // Dynamic Branding Logic
    const adminPrimary = selectedTenant?.adminPrimaryColor || "#6366f1";
    const adminTheme = selectedTenant?.adminTheme || "obsidian";
    const storeUrl = selectedTenant ? `/store/${selectedTenant.slug}` : "/";

    // Show loading state
    if (status === "loading") {
        return (
            <div className={`min-h-screen flex items-center justify-center admin-theme-${adminTheme}`}>
                <div className="pattern-bg" />
                <div className="text-center relative z-10">
                    <div className="w-24 h-24 border-[8px] border-[var(--admin-border)] border-t-[var(--admin-primary)] rounded-full animate-spin mx-auto mb-8 shadow-2xl" />
                    <p className="text-[10px] font-900 text-[var(--admin-text-muted)] uppercase tracking-[0.4em] animate-pulse">Establishing Secure Neural Link...</p>
                </div>
            </div>
        );
    }

    const handleLogout = async () => {
        await signOut({ callbackUrl: '/login' });
    };

    const menuItems = [
        {
            category: "Intelligence",
            items: [
                { name: "Dashboard", href: "/admin", icon: "🏠" },
                { name: "AI Studio", href: "/admin/ai-studio", icon: "🪄" },
                { name: "AI Logs", href: "/admin/ai-logs", icon: "🧠" },
                { name: "Analytics", href: "/admin/analytics", icon: "📊" },
            ]
        },
        {
            category: "Operations",
            items: [
                { name: "Products", href: "/admin/products", icon: "📦" },
                { name: "Categories", href: "/admin/categories", icon: "📁" },
                { name: "Orders", href: "/admin/orders", icon: "🛒" },
                { name: "Customers", href: "/admin/customers", icon: "👥" },
            ]
        },
        {
            category: "Experience",
            items: [
                { id: 'themes', name: 'Theme Library', icon: '🎨', href: '/admin/themes' },
                { id: 'builder', name: 'Visual Store Builder', icon: '✨', href: '/admin/builder' },
                { id: 'dnd-builder', name: 'Drag-and-Drop Builder', icon: '🧱', href: '/admin/dnd-builder' },
                { id: 'pages', name: 'Pages & Content', icon: '📄', href: '/admin/pages' },
                { id: 'forms', name: 'Form Submissions', icon: '📋', href: '/admin/forms' },
                { name: "Activity Trail", href: "/admin/platform/activity", icon: "📜" },
                { name: "Settings", href: "/admin/settings", icon: "⚙️" },
            ]
        },

        {
            category: "Platform",
            items: [
                { name: "All Tenants", href: "/admin/tenants", icon: "🏢" },
                { name: "User Management", href: "/admin/platform/users", icon: "👥" },
                { name: "AI Configuration", href: "/admin/platform/ai", icon: "🪄" },
            ]
        }
    ];

    const isActive = (href: string) => {
        if (href === "/admin") return pathname === href;
        return pathname.startsWith(href);
    };

    return (
        <>
            <style jsx global>{`
                :root {
                    --admin-primary: ${adminPrimary};
                    --admin-primary-50: ${adminPrimary}10;
                    --admin-primary-100: ${adminPrimary}20;
                }
                
                body {
                    background-color: #f8fafc;
                    color: #0f172a;
                    font-family: 'Inter', sans-serif;
                }

                .admin-sidebar {
                    background: #ffffff;
                    border-right: 1px solid #e2e8f0;
                }

                .sidebar-item-active {
                    background-color: var(--admin-primary-50);
                    color: var(--admin-primary) !important;
                    font-weight: 600;
                }
                
                .sidebar-item-active .icon {
                    color: var(--admin-primary);
                }

                .custom-scrollbar::-webkit-scrollbar {
                    width: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #e2e8f0;
                    border-radius: 10px;
                }
            `}</style>

            <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />

            <div className={`min-h-screen bg-slate-50 flex admin-theme-${adminTheme}`}>
                {/* Sidebar */}
                <aside className={`admin-sidebar fixed inset-y-0 left-0 bg-white shadow-sm transition-all duration-300 z-50 
                    ${sidebarCollapsed ? 'w-20' : 'w-64'} 
                    ${isMobileOpen ? 'translate-x-0' : '-translate-x-full xl:translate-x-0'}`}>

                    {/* Brand Section */}
                    <div className="h-16 flex items-center px-6 border-bottom border-slate-100 mb-4">
                        <div className="flex items-center gap-3 overflow-hidden">
                            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white flex-shrink-0">
                                <span className="text-lg">{selectedTenant?.adminLogo || "💎"}</span>
                            </div>
                            {!sidebarCollapsed && (
                                <h1 className="text-lg font-800 text-slate-900 tracking-tight truncate">
                                    {selectedTenant?.name || "Dashboard"}
                                </h1>
                            )}
                        </div>
                    </div>

                    {/* Navigation */}
                    <nav className="px-3 space-y-6 overflow-y-auto h-[calc(100vh-12rem)] custom-scrollbar">
                        {menuItems.map((section, idx) => {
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
                                        <h3 className="px-3 text-xs font-700 text-slate-400 uppercase tracking-wider mb-2">
                                            {section.category}
                                        </h3>
                                    )}
                                    <div className="space-y-1">
                                        {visibleItems.map((item) => (
                                            <Link
                                                key={item.href}
                                                href={item.href}
                                                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${isActive(item.href)
                                                    ? 'sidebar-item-active'
                                                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                                    }`}
                                            >
                                                <span className={`text-lg ${isActive(item.href) ? 'text-indigo-600' : 'text-slate-400'}`}>
                                                    {item.icon}
                                                </span>
                                                {!sidebarCollapsed && <span className="font-500">{item.name}</span>}
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </nav>

                    {/* Footer User Section */}
                    <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-100 bg-white">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 text-xs font-700 uppercase">
                                {(session?.user?.name?.[0] || "U").toUpperCase()}
                            </div>
                            {!sidebarCollapsed && (
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-700 text-slate-900 truncate">{session?.user?.name}</p>
                                    <p className="text-[10px] text-slate-500">Administrator</p>
                                </div>
                            )}
                            <button onClick={handleLogout} className="text-slate-400 hover:text-rose-500 transition-colors">
                                <span className="text-xl">🚪</span>
                            </button>
                        </div>
                    </div>
                </aside>

                {/* Main Content */}
                <div className={`flex-1 transition-all duration-300 ${sidebarCollapsed ? 'xl:ml-20' : 'xl:ml-64'} ml-0`}>
                    <header className="h-16 sticky top-0 bg-white/80 backdrop-blur-md border-b border-slate-200 z-40 px-6 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => setIsMobileOpen(!isMobileOpen)}
                                className="xl:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                            >
                                <span className="text-xl">☰</span>
                            </button>
                            <h2 className="text-lg font-700 text-slate-900">
                                {menuItems.flatMap(s => s.items).find(i => isActive(i.href))?.name || 'Dashboard'}
                            </h2>
                        </div>

                        <div className="flex items-center gap-4">
                            <TenantSelector />
                            <Link
                                href={storeUrl}
                                className="hidden sm:flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                            >
                                🌐 View Store
                            </Link>
                            <div className="relative">
                                <button
                                    onClick={() => setShowUserMenu(!showUserMenu)}
                                    className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200"
                                >
                                    <span className="text-xs">👤</span>
                                </button>
                                {showUserMenu && (
                                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-50">
                                        <div className="px-4 py-2 border-b border-slate-100 mb-1">
                                            <p className="text-sm font-700 text-slate-900">{session?.user?.name}</p>
                                            <p className="text-xs text-slate-500 truncate">{session?.user?.email}</p>
                                        </div>
                                        <button className="w-full px-4 py-2 text-left text-sm text-slate-600 hover:bg-slate-50 transition-colors">Settings</button>
                                        <button onClick={handleLogout} className="w-full px-4 py-2 text-left text-sm text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer">Sign Out</button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </header>

                    <main className="p-6">
                        {children}
                    </main>
                </div>
            </div>
        </>
    );
}
