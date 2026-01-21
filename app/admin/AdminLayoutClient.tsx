"use client";

import { useState, ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import ToastProvider from "@/components/ToastProvider";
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
                { id: 'pages', name: 'Pages & Content', icon: '📄', href: '/admin/pages' },
                { name: "Activity Trail", href: "/admin/platform/activity", icon: "📜" },
                { name: "Settings", href: "/admin/settings", icon: "⚙️" },
            ]
        },
        {
            category: "Platform",
            items: [
                { name: "All Tenants", href: "/admin/tenants", icon: "🏢" },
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
                    --admin-primary-glow: ${adminPrimary}40;
                }
                
                .admin-sidebar {
                    background: var(--bg-glass);
                    backdrop-filter: blur(40px) saturate(180%);
                    border-right: 1px solid var(--border-light);
                }
                
                .admin-sidebar::before {
                    content: '';
                    position: absolute;
                    inset: 0;
                    background: linear-gradient(180deg, 
                        rgba(99, 102, 241, 0.05) 0%, 
                        transparent 30%, 
                        transparent 70%, 
                        rgba(139, 92, 246, 0.03) 100%);
                    pointer-events: none;
                }

                .sidebar-item-active {
                    background: linear-gradient(135deg, var(--admin-primary) 0%, var(--accent-secondary) 100%) !important;
                    color: white !important;
                    box-shadow: 0 10px 40px -10px ${adminPrimary}, 0 0 0 1px rgba(255,255,255,0.1) inset;
                    transform: scale(1.02) translateX(4px);
                }
                
                .sidebar-item-active::before {
                    content: '';
                    position: absolute;
                    left: 0;
                    top: 50%;
                    transform: translateY(-50%);
                    width: 4px;
                    height: 60%;
                    background: white;
                    border-radius: 0 4px 4px 0;
                    opacity: 0.8;
                }

                .sidebar-accent {
                    background: linear-gradient(135deg, var(--admin-primary) 0%, var(--accent-secondary) 100%) !important;
                    box-shadow: 0 8px 30px -8px var(--admin-primary-glow);
                }
                
                .command-deck-header {
                    background: var(--bg-glass);
                    backdrop-filter: blur(40px) saturate(180%);
                    border-bottom: 1px solid var(--border-light);
                }
                
                .command-deck-header::before {
                    content: '';
                    position: absolute;
                    inset: 0;
                    background: linear-gradient(90deg, 
                        rgba(99, 102, 241, 0.03) 0%, 
                        transparent 50%, 
                        rgba(139, 92, 246, 0.02) 100%);
                    pointer-events: none;
                }
                
                .sidebar-nav-item {
                    position: relative;
                    transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
                }
                
                .sidebar-nav-item:hover:not(.sidebar-item-active) {
                    background: var(--bg-tertiary);
                    transform: translateX(4px);
                }
                
                .sidebar-nav-item::after {
                    content: '';
                    position: absolute;
                    inset: 0;
                    border-radius: inherit;
                    background: linear-gradient(135deg, transparent 0%, rgba(255,255,255,0.05) 100%);
                    opacity: 0;
                    transition: opacity 0.3s;
                }
                
                .sidebar-nav-item:hover::after {
                    opacity: 1;
                }
            `}</style>

            <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&family=Outfit:wght@400;700;900&display=swap" rel="stylesheet" />

            <div className={`min-h-screen admin-theme-${adminTheme} relative`}>
                <div className="pattern-bg" />
                <div className="relative z-10 min-h-screen">
                    {/* Sidebar */}
                    <aside className={`admin-sidebar fixed left-0 top-0 h-screen transition-all duration-700 z-50 ${sidebarCollapsed ? 'w-24' : 'w-80'}`}>
                        {/* Brand Hologram */}
                        <div className="h-32 flex items-center justify-between px-8">
                            {!sidebarCollapsed && (
                                <div className="flex items-center gap-5">
                                    <div className="w-14 h-14 rounded-2xl sidebar-accent flex items-center justify-center shadow-2xl transition-luxury hover:rotate-12 cursor-pointer">
                                        <span className="text-3xl">{selectedTenant?.adminLogo || "💎"}</span>
                                    </div>
                                    <div className="animate-in fade-in slide-in-from-left-4 duration-1000">
                                        <h1 className="text-2xl font-black tracking-tighter text-[var(--admin-text-primary)] leading-none">
                                            {selectedTenant?.name?.split(' ')[0] || "Meta"}
                                            <span className="text-[var(--admin-text-muted)] font-400 ml-1">OS</span>
                                        </h1>
                                        <div className="flex items-center gap-1.5 mt-1.5">
                                            <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_15px_#10b981] animate-pulse" />
                                            <p className="text-[9px] text-[var(--admin-text-muted)] font-900 uppercase tracking-widest">Neural Linked</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                            <button
                                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                                className="w-12 h-12 rounded-2xl flex items-center justify-center transition-luxury hover:bg-[var(--admin-border)] text-[var(--admin-text-primary)]"
                            >
                                <span className="text-xl">{sidebarCollapsed ? "👉" : "👈"}</span>
                            </button>
                        </div>

                        {/* Navigation Matrix */}
                        <nav className="p-8 space-y-12 overflow-y-auto h-[calc(100vh-16rem)] custom-scrollbar">
                            {menuItems.map((section, idx) => {
                                const visibleItems = section.items.filter(item => {
                                    if (item.name === "AI Configuration" || item.name === "All Tenants") {
                                        return session?.user?.role === "SUPER_ADMIN";
                                    }
                                    return true;
                                });

                                if (visibleItems.length === 0) return null;

                                return (
                                    <div key={idx} className="animate-in fade-in slide-in-from-bottom-8 duration-1000" style={{ transitionDelay: `${idx * 150}ms` }}>
                                        {!sidebarCollapsed && (
                                            <h3 className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.4em] mb-6 px-6 opacity-60">
                                                {section.category}
                                            </h3>
                                        )}
                                        <div className="space-y-3">
                                            {visibleItems.map((item) => (
                                                <Link
                                                    key={item.href}
                                                    href={item.href}
                                                    className={`sidebar-nav-item group relative flex items-center gap-5 px-6 py-4 rounded-2xl ${isActive(item.href)
                                                        ? 'sidebar-item-active'
                                                        : `text-[var(--text-secondary)] hover:text-[var(--text-primary)]`
                                                        }`}
                                                >
                                                    <span className={`text-2xl transition-all duration-300 ${isActive(item.href) ? 'scale-110' : 'grayscale group-hover:grayscale-0 group-hover:scale-110'}`}>
                                                        {item.icon}
                                                    </span>
                                                    {!sidebarCollapsed && <span className="font-semibold text-sm tracking-tight">{item.name}</span>}
                                                </Link>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}
                        </nav>
                    </aside>

                    {/* Command Deck */}
                    <div className={`transition-all duration-1000 ${sidebarCollapsed ? 'ml-24' : 'ml-80'}`}>
                        {/* Premium Header */}
                        <header className="h-20 sticky top-0 z-40 px-8 flex items-center justify-between command-deck-header">
                            <div className="flex items-center gap-8">
                                <div>
                                    <h1 className="text-2xl font-black tracking-tight text-[var(--admin-text-primary)] leading-none">
                                        {menuItems.flatMap(s => s.items).find(i => isActive(i.href))?.name || 'Dashboard'}
                                    </h1>
                                    <p className="text-xs text-[var(--text-muted)] font-medium mt-1">
                                        Manage your store efficiently
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <TenantSelector />

                                <Link
                                    href={storeUrl}
                                    className="btn-primary text-sm py-2 px-4"
                                >
                                    Live Store
                                </Link>

                                <div className="h-8 w-px bg-[var(--admin-border)] opacity-50" />

                                {/* User Profile */}
                                <div className="relative">
                                    <button
                                        onClick={() => setShowUserMenu(!showUserMenu)}
                                        className="flex items-center p-1 rounded-xl transition-all hover:bg-[var(--admin-border)]"
                                    >
                                        <div className="w-10 h-10 rounded-xl sidebar-accent flex items-center justify-center text-white font-bold text-lg shadow-md">
                                            {session?.user?.name?.[0]}
                                        </div>
                                    </button>

                                    {showUserMenu && (
                                        <div className="absolute right-0 mt-8 w-96 bg-[var(--admin-bg-surface)] rounded-[3rem] shadow-2xl border border-[var(--admin-border)] p-8 animate-in fade-in zoom-in-95 duration-700 z-50 backdrop-blur-3xl">
                                            <div className="p-8 bg-[var(--admin-border)] rounded-[2rem] mb-8 bg-opacity-20">
                                                <p className="text-2xl font-black text-[var(--admin-text-primary)] tracking-tight">{session?.user?.name}</p>
                                                <p className="text-sm text-[var(--admin-text-muted)] font-700 mb-6">{session?.user?.email}</p>
                                                <span className="px-5 py-2 bg-emerald-500 text-white rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl shadow-emerald-500/30">System Operator level 4</span>
                                            </div>
                                            <div className="space-y-3">
                                                <button className="w-full px-6 py-5 text-left text-sm font-800 text-[var(--admin-text-secondary)] hover:text-[var(--admin-text-primary)] hover:bg-[var(--admin-border)] rounded-2xl transition-luxury flex items-center gap-5">
                                                    <span>⚙️</span> Neural Configuration
                                                </button>
                                                <button
                                                    onClick={handleLogout}
                                                    className="w-full px-6 py-5 text-left text-sm font-800 text-rose-500 hover:bg-rose-500 hover:text-white rounded-2xl transition-luxury flex items-center gap-5"
                                                >
                                                    <span>🚪</span> De-Authorize Session
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </header>

                        {/* Operational Matrix */}
                        <main className="p-8 pt-8 min-h-[calc(100vh-8rem)]">
                            {children}
                        </main>
                    </div>

                    <ToastProvider />
                </div>
            </div>
        </>
    );
}
