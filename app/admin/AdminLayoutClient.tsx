"use client";

import { useState, ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useTenant } from "@/contexts/TenantContext";
import TenantSelector from "@/components/TenantSelector";
import { CommandMenu } from "@/components/admin/CommandMenu";
import {
    LayoutDashboard, Sparkles, Brain, BarChart3,
    Package, FolderOpen, ShoppingCart, Users,
    Palette, Wand2, Navigation, FileText,
    Gem, ClipboardList, ScrollText, Settings,
    Building2, Cpu, LogOut, ExternalLink,
    Menu, Search, ChevronDown
} from "lucide-react";
import { InstagramIcon } from "@/components/icons/InstagramIcon";

interface TenantData {
    id: string;
    name: string;
    slug: string;
    adminTheme?: string;
}

interface AdminLayoutClientProps {
    children: ReactNode;
    allTenants: TenantData[];
}

export default function AdminLayoutClient({ children, allTenants }: AdminLayoutClientProps) {
    const pathname = usePathname();
    const { data: session, status } = useSession();
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    const { selectedTenantId, allTenants: contextTenants } = useTenant();
    const selectedTenant = (contextTenants as TenantData[]).find(t => t.id === selectedTenantId) || allTenants.find(t => t.id === selectedTenantId);

    const storeUrl = selectedTenant ? `/store/${selectedTenant.slug}` : "/";

    if (status === "loading") {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#06060a]">
                <div className="w-6 h-6 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
            </div>
        );
    }

    const handleLogout = async () => {
        await signOut({ callbackUrl: '/login' });
    };

    const userRole = (session?.user as { role?: string })?.role;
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
                { name: "Instagram Import", href: "/admin/instagram", Icon: InstagramIcon },
                { name: "Categories", href: "/admin/categories", Icon: FolderOpen },
                { name: "Orders", href: "/admin/orders", Icon: ShoppingCart },
                { name: "Customers", href: "/admin/customers", Icon: Users },
            ]
        },
        {
            category: "Storefront",
            items: [
                { name: 'Theme Library', Icon: Palette, href: '/admin/themes' },
                { name: 'Theme Customizer', Icon: Wand2, href: '/admin/builder' },
                { name: 'Pages & Content', Icon: FileText, href: '/admin/pages' },
                { name: 'Store Navigation', Icon: Navigation, href: '/admin/navigation' },
            ]
        },
        {
            category: "Configuration",
            items: [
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

    const themeClass = selectedTenant?.adminTheme ? `admin-theme-${selectedTenant.adminTheme}` : 'admin-theme-light';

    return (
        <div className={`min-h-screen flex bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-300 ${themeClass}`} style={{ fontFamily: "'Inter', sans-serif" }}>
            <CommandMenu userRole={userRole} />

            {/* ─── Sidebar ─── */}
            <aside className={`fixed inset-y-0 left-0 z-50 w-[252px] bg-[#0c0c14] border-r border-white/[0.06] transition-transform duration-300 flex flex-col ${isMobileOpen ? 'translate-x-0' : '-translate-x-full xl:translate-x-0'}`}>
                
                {/* Brand */}
                <div className="h-16 flex items-center px-5 border-b border-white/[0.06] shrink-0">
                    <Link href="/admin" className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
                            <span className="font-bold text-sm" style={{ fontFamily: "'Outfit', sans-serif" }}>S</span>
                        </div>
                        <span className="font-semibold text-white tracking-tight text-[15px]" style={{ fontFamily: "'Outfit', sans-serif" }}>
                            Store<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">Fleet</span>
                        </span>
                    </Link>
                </div>

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto py-5 px-3 space-y-6 custom-scrollbar">
                    {menuItems.map((group, idx) => (
                        <div key={idx}>
                            <h3 className="px-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider mb-2">
                                {group.category}
                            </h3>
                            <div className="space-y-0.5">
                                {group.items.map((item) => {
                                    const IconComp = item.Icon;
                                    const active = isActive(item.href);
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-all duration-200 ${
                                                active 
                                                ? 'bg-indigo-500/10 text-indigo-400' 
                                                : 'text-slate-500 hover:text-slate-200 hover:bg-white/[0.04]'
                                            }`}
                                        >
                                            <IconComp className={`w-4 h-4 flex-shrink-0 ${active ? 'text-indigo-400' : 'text-slate-600'}`} />
                                            {item.name}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </nav>

                {/* User Footer */}
                <div className="p-3 border-t border-white/[0.06] shrink-0">
                    <div 
                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-white/[0.04] transition-colors cursor-pointer" 
                        onClick={() => setShowUserMenu(!showUserMenu)}
                    >
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500/20 to-violet-500/20 border border-white/[0.06] flex items-center justify-center text-xs font-semibold text-indigo-400">
                            {(session?.user?.name?.[0] || "U").toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-[13px] font-medium text-slate-200 truncate">{session?.user?.name}</p>
                            <p className="text-[10px] text-slate-600 font-medium">{isSuperAdmin ? 'Super Admin' : 'Tenant Admin'}</p>
                        </div>
                        <ChevronDown className={`w-3.5 h-3.5 text-slate-600 transition-transform ${showUserMenu ? 'rotate-180' : ''}`} />
                    </div>
                    {showUserMenu && (
                        <div className="mt-1 p-1.5 bg-white/[0.03] rounded-lg border border-white/[0.06]">
                            <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2 text-[13px] text-rose-400 hover:bg-white/[0.04] rounded-md transition-colors font-medium">
                                <LogOut className="w-3.5 h-3.5" /> Sign Out
                            </button>
                        </div>
                    )}
                </div>
            </aside>

            {/* ─── Main Content ─── */}
            <div className="flex-1 flex flex-col min-w-0 xl:ml-[252px] transition-all duration-300">
                
                {/* Header */}
                <header className="h-14 bg-[var(--bg-secondary,#0c0c14)] border-b border-[var(--border-light,rgba(255,255,255,0.06))] sticky top-0 z-40 px-6 flex items-center justify-between shrink-0 transition-colors duration-300">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setIsMobileOpen(!isMobileOpen)}
                            className="xl:hidden p-1.5 -ml-1.5 text-slate-500 hover:bg-white/[0.04] rounded-lg transition-colors"
                        >
                            <Menu className="w-5 h-5" />
                        </button>
                        
                        <h1 className="text-[15px] font-semibold text-[var(--text-primary)] hidden sm:block tracking-tight" style={{ fontFamily: "'Outfit', sans-serif" }}>
                            {menuItems.flatMap(s => s.items).find(i => isActive(i.href))?.name || 'Dashboard'}
                        </h1>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }))}
                            className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg border border-white/[0.06] bg-white/[0.02] text-slate-500 hover:bg-white/[0.04] hover:border-white/[0.1] transition-colors text-[13px] w-52"
                        >
                            <Search className="w-3.5 h-3.5" />
                            <span>Search...</span>
                            <span className="ml-auto text-[10px] font-medium bg-white/[0.04] px-1.5 py-0.5 rounded text-slate-600">⌘K</span>
                        </button>
                        
                        <div className="h-5 w-px bg-white/[0.06] hidden sm:block" />
                        
                        <div className="hidden sm:block">
                            <TenantSelector />
                        </div>
                        
                        <Link
                            href={storeUrl}
                            target="_blank"
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/15 text-[13px] font-medium rounded-lg transition-colors border border-indigo-500/10"
                        >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">View Store</span>
                        </Link>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 p-6 md:p-8 overflow-x-hidden bg-[var(--bg-primary)] transition-colors duration-300">
                    <div className="max-w-7xl mx-auto w-full">
                        {children}
                    </div>
                </main>
            </div>
            
            {/* Mobile Overlay */}
            {isMobileOpen && (
                <div 
                    className="fixed inset-0 bg-black/50 z-40 xl:hidden backdrop-blur-sm"
                    onClick={() => setIsMobileOpen(false)}
                />
            )}

            <style jsx global>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 3px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: rgba(255,255,255,0.06);
                    border-radius: 3px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: rgba(255,255,255,0.12);
                }
            `}</style>
        </div>
    );
}