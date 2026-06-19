"use client";

import { useState, ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useTenant } from "@/contexts/TenantContext";
import TenantSelector from "@/components/TenantSelector";
import AntigravityThemeEffects from "@/components/admin/AntigravityThemeEffects";
import { CommandMenu } from "@/components/admin/CommandMenu";
import {
    LayoutDashboard, Sparkles, Brain, BarChart3,
    Package, FolderOpen, ShoppingCart, Users,
    Palette, Wand2, Grid3X3, Navigation, FileText,
    Gem, ClipboardList, ScrollText, Settings,
    Building2, Cpu, LogOut, User, ExternalLink,
    Menu, ChevronLeft, ChevronRight, Dot, Search
} from "lucide-react";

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
    const adminTheme = selectedTenant?.adminTheme || "antigravity"; // Elevating default to Antigravity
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

    const userRole = (session?.user as any)?.role;
    const isSuperAdmin = userRole === 'SUPER_ADMIN';

    const baseMenuItems = [
        {
            category: "Intelligence",
            items: [
                { name: "Dashboard", href: "/admin", Icon: LayoutDashboard },
                { name: "AI Studio", href: "/admin/ai-studio", Icon: Sparkles },
                { name: "AI Logs", href: "/admin/ai-logs", Icon: Brain },
                { name: "Analytics", href: "/admin/analytics", Icon: BarChart3 },
            ]
        },
        {
            category: "Operations",
            items: [
                { name: "Products", href: "/admin/products", Icon: Package },
                { name: "Categories", href: "/admin/categories", Icon: FolderOpen },
                { name: "Orders", href: "/admin/orders", Icon: ShoppingCart },
                { name: "Customers", href: "/admin/customers", Icon: Users },
            ]
        },
        {
            category: "Experience",
            items: [
                { name: 'Theme Library', Icon: Palette, href: '/admin/themes' },
                { name: 'Visual Store Builder', Icon: Wand2, href: '/admin/builder' },
                { name: 'Drag-and-Drop Builder', Icon: Grid3X3, href: '/admin/dnd-builder' },
                { name: 'Storefront Navigation', Icon: Navigation, href: '/admin/navigation' },
                { name: 'Pages & Content', Icon: FileText, href: '/admin/pages' },
                { name: 'Template Library', Icon: Gem, href: '/admin/templates' },
                { name: 'Form Submissions', Icon: ClipboardList, href: '/admin/forms' },
                { name: "Activity Trail", href: "/admin/platform/activity", Icon: ScrollText },
                { name: "Settings", href: "/admin/settings", Icon: Settings },
            ]
        }
    ];

    const menuItems = isSuperAdmin 
        ? [
            ...baseMenuItems,
            {
                category: "Platform",
                items: [
                    { name: "All Tenants", href: "/admin/tenants", Icon: Building2 },
                    { name: "User Management", href: "/admin/platform/users", Icon: Users },
                    { name: "AI Configuration", href: "/admin/platform/ai", Icon: Cpu },
                ]
            }
        ]
        : baseMenuItems;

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
                    --sidebar-width: ${sidebarCollapsed ? '80px' : '280px'};
                    --sidebar-bg: var(--bg-secondary);
                    --sidebar-border: var(--border-light);
                    
                    /* Admin System Aliases */
                    --admin-text-primary: var(--text-primary);
                    --admin-text-secondary: var(--text-secondary);
                    --admin-text-muted: var(--text-muted);
                    --admin-bg-surface: var(--bg-secondary);
                    --admin-border: var(--border-light);
                }
                
                body {
                    margin: 0;
                    padding: 0;
                    font-family: ${adminTheme === 'antigravity' ? "'Inter', 'Space Grotesk', sans-serif" : "'Inter', sans-serif"};
                }

                .admin-theme-light, .admin-theme-antigravity, .admin-theme-obsidian, .admin-theme-dark, .admin-theme-glass {
                    background-color: var(--bg-primary);
                    color: var(--text-primary);
                }

                .admin-theme-antigravity .admin-sidebar {
                    background: rgba(10, 10, 15, 0.95);
                    border-right: 1px solid rgba(255, 255, 255, 0.05);
                }

                .admin-theme-antigravity .sidebar-item-active {
                    background: linear-gradient(135deg, #6366f1 0%, #ec4899 100%);
                    box-shadow: 0 10px 20px rgba(99, 102, 241, 0.3);
                }

                .admin-sidebar {
                    background: var(--sidebar-bg);
                    backdrop-filter: blur(20px);
                    border-right: 1px solid var(--sidebar-border);
                    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .sidebar-item {
                    transition: all 0.2s ease;
                    position: relative;
                }

                .sidebar-item-active {
                    background: linear-gradient(135deg, var(--admin-primary) 0%, ${adminPrimary}dd 100%);
                    color: #ffffff !important;
                    box-shadow: 0 4px 12px ${adminPrimary}40;
                }
                
                .sidebar-item-active .icon {
                    color: #ffffff;
                }

                .nav-tooltip {
                    position: absolute;
                    left: calc(100% + 12px);
                    top: 50%;
                    transform: translateY(-50%);
                    background: #1e293b;
                    color: white;
                    padding: 8px 12px;
                    border-radius: 8px;
                    font-size: 12px;
                    font-weight: 600;
                    white-space: nowrap;
                    opacity: 0;
                    visibility: hidden;
                    transition: all 0.2s ease;
                    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
                    z-index: 100;
                }

                .group:hover .nav-tooltip {
                    opacity: 1;
                    visibility: visible;
                    left: calc(100% + 16px);
                }

                .custom-scrollbar::-webkit-scrollbar {
                    width: 0px;
                }
            `}</style>

            <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Space+Grotesk:wght@300;400;500;600;700&display=swap" rel="stylesheet" />

            {adminTheme === 'antigravity' && <AntigravityThemeEffects />}
            <CommandMenu userRole={userRole} />

            <div className={`min-h-screen flex admin-theme-${adminTheme} relative z-10`}>
                {/* Sidebar */}
                <aside className={`admin-sidebar fixed inset-y-0 left-0 shadow-2xl z-50 
                    ${sidebarCollapsed ? 'w-20' : 'w-72'} 
                    ${isMobileOpen ? 'translate-x-0' : '-translate-x-full xl:translate-x-0'}`}>

                    {/* Brand Section */}
                    <div className="h-20 flex items-center justify-between px-6 mb-6">
                        <div className="flex items-center gap-3 overflow-hidden">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white flex-shrink-0 shadow-lg shadow-indigo-200">
                                {selectedTenant?.adminLogo
                                    ? <span className="text-xl">{selectedTenant.adminLogo}</span>
                                    : <Gem className="w-5 h-5 text-white" />
                                }
                            </div>
                            {!sidebarCollapsed && (
                                <div className="animate-in fade-in slide-in-from-left-4 duration-500">
                                    <h1 className={`text-base font-900 tracking-tighter leading-none ${adminTheme !== 'light' ? 'text-white' : 'text-slate-900'}`}>
                                        {selectedTenant?.name || "Lumina CMS"}
                                    </h1>
                                    <p className={`text-[9px] font-black uppercase tracking-[0.2em] mt-1 ${adminTheme !== 'light' ? 'text-indigo-400' : 'text-indigo-500'}`}>Operational</p>
                                </div>
                            )}
                        </div>

                        {/* Toggle Button */}
                        <button
                            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                            className={`hidden xl:flex w-8 h-8 rounded-lg items-center justify-center transition-all shadow-sm ${adminTheme !== 'light' ? 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10' : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-indigo-600 hover:border-indigo-200 hover:bg-white'}`}
                        >
                            {sidebarCollapsed
                                ? <ChevronRight className="w-4 h-4" />
                                : <ChevronLeft className="w-4 h-4" />
                            }
                        </button>
                    </div>

                    {/* Navigation */}
                    <nav className="px-4 space-y-8 overflow-y-auto h-[calc(100vh-14rem)] custom-scrollbar pb-10">
                        {menuItems.map((section, idx) => {
                            const visibleItems = section.items.filter(item => {
                                if (item.name === "AI Configuration" || item.name === "All Tenants") {
                                    return session?.user?.role === "SUPER_ADMIN";
                                }
                                return true;
                            });

                            if (visibleItems.length === 0) return null;

                            return (
                                <div key={idx} className="space-y-2">
                                    {!sidebarCollapsed ? (
                                        <h3 className="px-3 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">
                                            {section.category}
                                        </h3>
                                    ) : (
                                        <div className={`h-[1px] mx-2 my-4 ${adminTheme !== 'light' ? 'bg-white/5' : 'bg-slate-100'}`} />
                                    )}
                                    <div className="space-y-1">
                                        {visibleItems.map((item) => {
                                            const IconComp = item.Icon;
                                            return (
                                                <Link
                                                    key={item.href}
                                                    href={item.href}
                                                    className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs transition-all duration-300 relative sidebar-item ${isActive(item.href)
                                                        ? 'sidebar-item-active'
                                                        : 'text-slate-500 hover:bg-indigo-50/50 hover:text-indigo-600'
                                                        } ${sidebarCollapsed ? 'justify-center' : ''}`}
                                                >
                                                    <IconComp className={`w-4 h-4 flex-shrink-0 transition-transform duration-300 group-hover:scale-110 ${isActive(item.href) ? 'text-white' : 'text-slate-400 group-hover:text-indigo-500'}`} />
                                                    {!sidebarCollapsed && (
                                                        <span className="font-800 tracking-tight">{item.name}</span>
                                                    )}

                                                    {/* Tooltip for Collapsed State */}
                                                    {sidebarCollapsed && (
                                                        <div className="nav-tooltip">
                                                            {item.name}
                                                        </div>
                                                    )}

                                                    {isActive(item.href) && !sidebarCollapsed && (
                                                        <Dot className="absolute right-2 w-4 h-4 text-white" />
                                                    )}
                                                </Link>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </nav>

                    {/* Footer User Section */}
                    <div className={`absolute bottom-0 left-0 right-0 p-4 border-t transition-all ${adminTheme === 'antigravity' ? 'border-white/5 bg-slate-900/50 backdrop-blur-md' : 'border-slate-100 bg-white/50 backdrop-blur-md'}`}>
                        <div className={`p-3 rounded-2xl border flex items-center gap-3 transition-all ${adminTheme === 'antigravity' ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-100'} ${sidebarCollapsed ? 'justify-center' : ''}`}>
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-900 uppercase shadow-sm ${adminTheme === 'antigravity' ? 'bg-indigo-500/20 border border-indigo-500/30 text-indigo-300' : 'bg-indigo-100 border border-indigo-200 text-indigo-600'}`}>
                                {(session?.user?.name?.[0] || "U").toUpperCase()}
                            </div>
                            {!sidebarCollapsed && (
                                <div className="flex-1 min-w-0 animate-in fade-in duration-500">
                                    <p className={`text-xs font-900 truncate ${adminTheme === 'antigravity' ? 'text-white' : 'text-slate-900'}`}>{session?.user?.name}</p>
                                    <p className={`text-[9px] font-black uppercase tracking-widest mt-0.5 ${adminTheme === 'antigravity' ? 'text-slate-400' : 'text-slate-400'}`}>Administrator</p>
                                </div>
                            )}
                            {!sidebarCollapsed && (
                                <button onClick={handleLogout} aria-label="Sign out" className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all shadow-sm ${adminTheme === 'antigravity' ? 'bg-white/5 border border-white/10 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10' : 'bg-white border border-slate-200 text-slate-300 hover:text-rose-500 hover:bg-rose-50'}`}>
                                    <LogOut className="w-3.5 h-3.5" />
                                </button>
                            )}
                        </div>
                    </div>
                </aside>

                {/* Main Content */}
                <div className={`flex-1 transition-all duration-300 ${sidebarCollapsed ? 'xl:ml-20' : 'xl:ml-72'} ml-0`}>
                    <header className={`h-20 sticky top-0 z-40 px-10 flex items-center justify-between border-b transition-all ${adminTheme === 'antigravity' ? 'bg-slate-900/60 backdrop-blur-2xl border-white/5' : 'bg-white/70 backdrop-blur-xl border-slate-200'}`}>
                        <div className="flex items-center gap-6">
                            <button
                                onClick={() => setIsMobileOpen(!isMobileOpen)}
                                aria-label="Toggle menu"
                                className={`xl:hidden w-10 h-10 flex items-center justify-center rounded-xl transition-all ${adminTheme === 'antigravity' ? 'text-slate-400 hover:bg-white/5' : 'text-slate-600 hover:bg-slate-100'}`}
                            >
                                <Menu className="w-5 h-5" />
                            </button>
                            <div className="flex flex-col">
                                <h2 className={`text-lg font-900 tracking-tight leading-none ${adminTheme !== 'light' ? 'text-white' : 'text-slate-900'}`}>
                                    {menuItems.flatMap(s => s.items).find(i => isActive(i.href))?.name || 'Omni-Channel Control'}
                                </h2>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Terminal Session Active</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-6">
                            <button
                                onClick={() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }))}
                                className={`hidden md:flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all text-sm w-64 ${adminTheme === 'antigravity' ? 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10 hover:text-white' : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-white hover:border-slate-300'}`}
                            >
                                <Search className="w-4 h-4" />
                                <span>Search anything...</span>
                                <span className="ml-auto text-[10px] font-bold bg-slate-200/50 px-1.5 py-0.5 rounded text-slate-500">⌘K</span>
                            </button>
                            <div className="hidden sm:block">
                                <TenantSelector />
                            </div>
                            <Link
                                href={storeUrl}
                                className={`hidden lg:flex items-center gap-2 px-6 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-xl group ${adminTheme === 'antigravity' ? 'bg-white text-slate-900 hover:bg-indigo-50 shadow-white/5' : 'bg-slate-900 text-white hover:bg-indigo-600 shadow-slate-200'}`}
                            >
                                <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                                View Storefront
                            </Link>
                            <div className="relative">
                                <button
                                    onClick={() => setShowUserMenu(!showUserMenu)}
                                    aria-label="User menu"
                                    className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-all shadow-sm ${adminTheme === 'antigravity' ? 'bg-white/5 border-white/10 text-slate-400 hover:text-white' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-white'}`}
                                >
                                    <User className="w-4 h-4" />
                                </button>
                                {showUserMenu && (
                                    <div className={`absolute right-0 mt-4 w-64 backdrop-blur-2xl rounded-2xl shadow-2xl border py-3 z-50 animate-in zoom-in-95 duration-200 ${adminTheme === 'antigravity' ? 'bg-slate-900/90 border-white/10' : 'bg-white/90 border-slate-100'}`}>
                                        <div className={`px-5 py-3 border-b mb-2 ${adminTheme === 'antigravity' ? 'border-white/5' : 'border-slate-100'}`}>
                                            <p className={`text-sm font-900 ${adminTheme === 'antigravity' ? 'text-white' : 'text-slate-900'}`}>{session?.user?.name}</p>
                                            <p className="text-[10px] font-bold text-slate-400 truncate mt-0.5">{session?.user?.email}</p>
                                        </div>
                                        <button className={`w-full px-5 py-2.5 text-left text-xs font-800 transition-colors ${adminTheme === 'antigravity' ? 'text-slate-400 hover:bg-white/5 hover:text-white' : 'text-slate-600 hover:bg-slate-50 hover:text-indigo-600'}`}>Workspace Settings</button>
                                        <button className={`w-full px-5 py-2.5 text-left text-xs font-800 transition-colors ${adminTheme === 'antigravity' ? 'text-slate-400 hover:bg-white/5 hover:text-white' : 'text-slate-600 hover:bg-slate-50 hover:text-indigo-600'}`}>API Keys</button>
                                        <hr className={`my-2 ${adminTheme === 'antigravity' ? 'border-white/5' : 'border-slate-50'}`} />
                                        <button onClick={handleLogout} className="w-full px-5 py-2.5 text-left text-xs font-900 text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer">Terminate Session</button>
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
