"use client";

import { useEffect, useState } from "react";
import { Command } from "cmdk";
import { useRouter } from "next/navigation";
import { 
    LayoutDashboard, Sparkles, Brain, BarChart3,
    Package, FolderOpen, ShoppingCart, Users,
    Palette, Wand2, Grid3X3, Navigation, FileText,
    Gem, ClipboardList, ScrollText, Settings,
    Building2, Cpu
} from "lucide-react";

export function CommandMenu({ userRole }: { userRole?: string }) {
    const [open, setOpen] = useState(false);
    const router = useRouter();

    useEffect(() => {
        const down = (e: KeyboardEvent) => {
            if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                setOpen((open) => !open);
            }
        };

        document.addEventListener("keydown", down);
        return () => document.removeEventListener("keydown", down);
    }, []);

    const runCommand = (command: () => void) => {
        setOpen(false);
        command();
    };

    const isSuperAdmin = userRole === 'SUPER_ADMIN';

    // This inline style block is required to add custom CSS for cmdk animations
    return (
        <>
            <style jsx global>{`
                [cmdk-dialog] {
                    animation: contentShow 0.15s cubic-bezier(0.16, 1, 0.3, 1);
                }
                
                @keyframes contentShow {
                    from { opacity: 0; transform: scale(0.96); }
                    to { opacity: 1; transform: scale(1); }
                }
                
                [cmdk-item][data-selected="true"] {
                    background-color: #e0e7ff;
                    color: #4338ca;
                }
            `}</style>
            
            <Command.Dialog 
                open={open} 
                onOpenChange={setOpen}
                label="Global Command Menu"
                className="fixed inset-0 z-[100] flex items-start justify-center pt-[20vh] bg-slate-900/60 backdrop-blur-md"
            >
                <div className="w-[600px] max-w-[90vw] bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200/50 flex flex-col">
                    <Command.Input 
                        placeholder="What do you need to do?" 
                        className="w-full px-6 py-5 border-b border-slate-100 text-lg outline-none placeholder:text-slate-400 bg-transparent text-slate-900 font-semibold"
                    />
                    
                    <Command.List className="max-h-[400px] overflow-y-auto p-2">
                        <Command.Empty className="py-12 text-center text-slate-500 font-medium">No commands found. Try a different search term.</Command.Empty>

                        <Command.Group heading="Intelligence" className="px-2 py-2 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-black [&_[cmdk-group-heading]]:text-indigo-400 [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.2em]">
                            <Command.Item onSelect={() => runCommand(() => router.push('/admin'))} className="flex items-center gap-4 px-4 py-3 rounded-2xl cursor-pointer transition-colors text-slate-700">
                                <LayoutDashboard className="w-4 h-4 opacity-50" />
                                <span className="font-semibold text-sm">Dashboard</span>
                            </Command.Item>
                            <Command.Item onSelect={() => runCommand(() => router.push('/admin/ai-studio'))} className="flex items-center gap-4 px-4 py-3 rounded-2xl cursor-pointer transition-colors text-slate-700">
                                <Sparkles className="w-4 h-4 opacity-50" />
                                <span className="font-semibold text-sm">AI Studio</span>
                            </Command.Item>
                            <Command.Item onSelect={() => runCommand(() => router.push('/admin/ai-logs'))} className="flex items-center gap-4 px-4 py-3 rounded-2xl cursor-pointer transition-colors text-slate-700">
                                <Brain className="w-4 h-4 opacity-50" />
                                <span className="font-semibold text-sm">AI Logs</span>
                            </Command.Item>
                            <Command.Item onSelect={() => runCommand(() => router.push('/admin/analytics'))} className="flex items-center gap-4 px-4 py-3 rounded-2xl cursor-pointer transition-colors text-slate-700">
                                <BarChart3 className="w-4 h-4 opacity-50" />
                                <span className="font-semibold text-sm">Analytics</span>
                            </Command.Item>
                        </Command.Group>

                        <Command.Group heading="Operations" className="px-2 py-2 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-black [&_[cmdk-group-heading]]:text-indigo-400 [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.2em]">
                            <Command.Item onSelect={() => runCommand(() => router.push('/admin/products/new'))} className="flex items-center gap-4 px-4 py-3 rounded-2xl cursor-pointer transition-colors text-slate-700">
                                <Package className="w-4 h-4 opacity-50" />
                                <span className="font-semibold text-sm">Add New Product</span>
                            </Command.Item>
                            <Command.Item onSelect={() => runCommand(() => router.push('/admin/products'))} className="flex items-center gap-4 px-4 py-3 rounded-2xl cursor-pointer transition-colors text-slate-700">
                                <Package className="w-4 h-4 opacity-50" />
                                <span className="font-semibold text-sm">View All Products</span>
                            </Command.Item>
                            <Command.Item onSelect={() => runCommand(() => router.push('/admin/categories'))} className="flex items-center gap-4 px-4 py-3 rounded-2xl cursor-pointer transition-colors text-slate-700">
                                <FolderOpen className="w-4 h-4 opacity-50" />
                                <span className="font-semibold text-sm">Categories</span>
                            </Command.Item>
                            <Command.Item onSelect={() => runCommand(() => router.push('/admin/orders'))} className="flex items-center gap-4 px-4 py-3 rounded-2xl cursor-pointer transition-colors text-slate-700">
                                <ShoppingCart className="w-4 h-4 opacity-50" />
                                <span className="font-semibold text-sm">Orders</span>
                            </Command.Item>
                            <Command.Item onSelect={() => runCommand(() => router.push('/admin/customers'))} className="flex items-center gap-4 px-4 py-3 rounded-2xl cursor-pointer transition-colors text-slate-700">
                                <Users className="w-4 h-4 opacity-50" />
                                <span className="font-semibold text-sm">Customers</span>
                            </Command.Item>
                        </Command.Group>

                    <Command.Group heading="Storefront" className="px-2 py-2 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-black [&_[cmdk-group-heading]]:text-indigo-400 [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.2em]">
                        <Command.Item onSelect={() => runCommand(() => router.push('/admin/themes'))} className="flex items-center gap-4 px-4 py-3 rounded-2xl cursor-pointer transition-colors text-slate-700">
                            <Palette className="w-4 h-4 opacity-50" />
                            <span className="font-semibold text-sm">Theme Library</span>
                        </Command.Item>
                        <Command.Item onSelect={() => runCommand(() => router.push('/admin/builder'))} className="flex items-center gap-4 px-4 py-3 rounded-2xl cursor-pointer transition-colors text-slate-700">
                            <Wand2 className="w-4 h-4 opacity-50" />
                            <span className="font-semibold text-sm">Theme Customizer</span>
                        </Command.Item>
                        <Command.Item onSelect={() => runCommand(() => router.push('/admin/pages'))} className="flex items-center gap-4 px-4 py-3 rounded-2xl cursor-pointer transition-colors text-slate-700">
                            <FileText className="w-4 h-4 opacity-50" />
                            <span className="font-semibold text-sm">Pages & Content</span>
                        </Command.Item>
                        <Command.Item onSelect={() => runCommand(() => router.push('/admin/navigation'))} className="flex items-center gap-4 px-4 py-3 rounded-2xl cursor-pointer transition-colors text-slate-700">
                            <Navigation className="w-4 h-4 opacity-50" />
                            <span className="font-semibold text-sm">Store Navigation</span>
                        </Command.Item>
                    </Command.Group>

                    <Command.Group heading="Configuration" className="px-2 py-2 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-black [&_[cmdk-group-heading]]:text-indigo-400 [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.2em]">
                        <Command.Item onSelect={() => runCommand(() => router.push('/admin/templates'))} className="flex items-center gap-4 px-4 py-3 rounded-2xl cursor-pointer transition-colors text-slate-700">
                            <Gem className="w-4 h-4 opacity-50" />
                            <span className="font-semibold text-sm">Template Library</span>
                        </Command.Item>
                        <Command.Item onSelect={() => runCommand(() => router.push('/admin/forms'))} className="flex items-center gap-4 px-4 py-3 rounded-2xl cursor-pointer transition-colors text-slate-700">
                            <ClipboardList className="w-4 h-4 opacity-50" />
                            <span className="font-semibold text-sm">Form Submissions</span>
                        </Command.Item>
                        <Command.Item onSelect={() => runCommand(() => router.push('/admin/platform/activity'))} className="flex items-center gap-4 px-4 py-3 rounded-2xl cursor-pointer transition-colors text-slate-700">
                            <ScrollText className="w-4 h-4 opacity-50" />
                            <span className="font-semibold text-sm">Activity Trail</span>
                        </Command.Item>
                        <Command.Item onSelect={() => runCommand(() => router.push('/admin/settings'))} className="flex items-center gap-4 px-4 py-3 rounded-2xl cursor-pointer transition-colors text-slate-700">
                            <Settings className="w-4 h-4 opacity-50" />
                            <span className="font-semibold text-sm">Store Settings</span>
                        </Command.Item>
                    </Command.Group>

                        {isSuperAdmin && (
                            <Command.Group heading="Platform (Super Admin)" className="px-2 py-2 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-black [&_[cmdk-group-heading]]:text-rose-400 [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.2em]">
                                <Command.Item onSelect={() => runCommand(() => router.push('/admin/tenants'))} className="flex items-center gap-4 px-4 py-3 rounded-2xl cursor-pointer transition-colors text-slate-700">
                                    <Building2 className="w-4 h-4 opacity-50" />
                                    <span className="font-semibold text-sm">All Tenants</span>
                                </Command.Item>
                                <Command.Item onSelect={() => runCommand(() => router.push('/admin/platform/users'))} className="flex items-center gap-4 px-4 py-3 rounded-2xl cursor-pointer transition-colors text-slate-700">
                                    <Users className="w-4 h-4 opacity-50" />
                                    <span className="font-semibold text-sm">User Management</span>
                                </Command.Item>
                                <Command.Item onSelect={() => runCommand(() => router.push('/admin/platform/ai'))} className="flex items-center gap-4 px-4 py-3 rounded-2xl cursor-pointer transition-colors text-slate-700">
                                    <Cpu className="w-4 h-4 opacity-50" />
                                    <span className="font-semibold text-sm">AI Configuration</span>
                                </Command.Item>
                            </Command.Group>
                        )}
                    </Command.List>
                    
                    <div className="bg-slate-50/80 px-6 py-4 border-t border-slate-100 flex items-center gap-4 text-xs font-semibold text-slate-400">
                        <span className="flex items-center gap-1.5"><kbd className="bg-white border border-slate-200 px-1.5 py-0.5 rounded shadow-sm text-slate-600 font-sans">↑</kbd><kbd className="bg-white border border-slate-200 px-1.5 py-0.5 rounded shadow-sm text-slate-600 font-sans">↓</kbd> navigate</span>
                        <span className="flex items-center gap-1.5"><kbd className="bg-white border border-slate-200 px-1.5 py-0.5 rounded shadow-sm text-slate-600 font-sans">Enter</kbd> select</span>
                        <span className="flex items-center gap-1.5"><kbd className="bg-white border border-slate-200 px-1.5 py-0.5 rounded shadow-sm text-slate-600 font-sans">Esc</kbd> close</span>
                    </div>
                </div>
            </Command.Dialog>
        </>
    );
}
