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
    Palette, Wand2, Grid3X3, Navigation, FileText,
    Gem, ClipboardList, ScrollText, Settings,
    Building2, Cpu, LogOut, User, ExternalLink,
    Menu, Search
} from "lucide-react";

interface AdminLayoutClientProps {
    children: ReactNode;
    allTenants: any[];
}

export default function AdminLayoutClient({ children, allTenants }: AdminLayoutClientProps) {
    const pathname = usePathname();
    const { data: session, status } = useSession();
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    const { selectedTenantId, allTenants: contextTenants } = useTenant();
    const selectedTenant = contextTenants.find(t => t.id === selectedTenantId) || allTenants.find(t => t.id === selectedTenantId);

    const storeUrl = selectedTenant ? `/store/${selectedTenant.slug}` : "/";

    if (status === "loading") {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA]">
                <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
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

    return (
        <div className="min-h-screen flex bg-[#FAFAFA] text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900">
            <CommandMenu userRole={userRole} />

            {/* Sidebar (Solid Premium Dark) */}
            <aside className={`fixed inset-y-0 left-0 z-50 w-[260px] bg-slate-900 text-slate-300 border-r border-slate-800 transition-transform duration-300 flex flex-col ${isMobileOpen ? 'translate-x-0' : '-translate-x-full xl:translate-x-0'}`}>
                
                {/* Brand Header */}
                <div className="h-16 flex items-center px-6 border-b border-slate-800 shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center text-white shadow-sm">
                            <span className="font-bold text-sm">S</span>
                        </div>
                        <span className="font-bold text-slate-100 tracking-tight">Store<span className="text-indigo-400">Fleet</span></span>
                    </div>
                </div>

                {/* Navigation Links */}
                <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-8 custom-scrollbar">
                    {menuItems.map((group, idx) => (
                        <div key={idx}>
                            <h3 className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">
                                {group.category}
                            </h3>
                            <div className="space-y-1">
                                {group.items.map((item) => {
                                    const IconComp = item.Icon;
                                    const active = isActive(item.href);
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                                                active 
                                                ? 'bg-indigo-500/10 text-indigo-400' 
                                                : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
                                            }`}
                                        >
                                            <IconComp className={`w-4 h-4 ${active ? 'text-indigo-400' : 'text-slate-500'}`} />
                                            {item.name}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </nav>

                {/* User Profile Footer */}
                <div className="p-4 border-t border-slate-800 shrink-0">
                    <div className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer" onClick={() => setShowUserMenu(!showUserMenu)}>
                        <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-slate-300">
                            {(session?.user?.name?.[0] || "U").toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-slate-200 truncate">{session?.user?.name}</p>
                            <p className="text-[10px] text-slate-500 uppercase tracking-wide font-medium">{isSuperAdmin ? 'Super Admin' : 'Tenant Admin'}</p>
                        </div>
                    </div>
                    {/* Inline Logout for simplicity */}
                    {showUserMenu && (
                        <div className="mt-2 p-2 bg-slate-800 rounded-lg border border-slate-700">
                            <button onClick={handleLogout} className="w-full flex items-center gap-2 px-2 py-1.5 text-sm text-rose-400 hover:bg-slate-700 rounded-md transition-colors font-medium">
                                <LogOut className="w-4 h-4" /> Sign Out
                            </button>
                        </div>
                    )}
                </div>
            </aside>

            {/* Main Content Wrapper */}
            <div className="flex-1 flex flex-col min-w-0 xl:ml-[260px] transition-all duration-300">
                
                {/* Top Header */}
                <header className="h-16 bg-white border-b border-slate-200 sticky top-0 z-40 px-6 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsMobileOpen(!isMobileOpen)}
                            className="xl:hidden p-2 -ml-2 text-slate-500 hover:bg-slate-100 rounded-lg"
                        >
                            <Menu className="w-5 h-5" />
                        </button>
                        
                        {/* Page Title Context */}
                        <h1 className="text-lg font-bold text-slate-900 hidden sm:block tracking-tight">
                            {menuItems.flatMap(s => s.items).find(i => isActive(i.href))?.name || 'Dashboard'}
                        </h1>
                    </div>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }))}
                            className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-500 hover:bg-white hover:border-slate-300 transition-colors text-sm w-56"
                        >
                            <Search className="w-4 h-4" />
                            <span>Search...</span>
                            <span className="ml-auto text-[10px] font-bold bg-slate-200 px-1.5 py-0.5 rounded text-slate-600">⌘K</span>
                        </button>
                        
                        <div className="h-6 w-px bg-slate-200 hidden sm:block" />
                        
                        <div className="hidden sm:block">
                            <TenantSelector />
                        </div>
                        
                        <Link
                            href={storeUrl}
                            target="_blank"
                            className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 text-sm font-semibold rounded-lg transition-colors"
                        >
                            <ExternalLink className="w-4 h-4" />
                            <span className="hidden sm:inline">View Store</span>
                        </Link>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 p-6 md:p-8 overflow-x-hidden">
                    <div className="max-w-7xl mx-auto w-full">
                        {children}
                    </div>
                </main>
            </div>
            
            {/* Mobile Overlay */}
            {isMobileOpen && (
                <div 
                    className="fixed inset-0 bg-slate-900/50 z-40 xl:hidden"
                    onClick={() => setIsMobileOpen(false)}
                />
            )}

            <style jsx global>{`
                :root {
                    --admin-bg-surface: #ffffff;
                    --admin-border: #e2e8f0;
                    --admin-text-primary: #0f172a;
                    --admin-text-muted: #64748b;
                }
                .custom-scrollbar::-webkit-scrollbar {
                    width: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #334155;
                    border-radius: 4px;
                }
            `}</style>
        </div>
    );
}