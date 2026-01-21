"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { showToast } from "@/components/ToastProvider";

interface Tenant {
    id: string;
    name: string;
    slug: string;
}

interface User {
    id: string;
    email: string;
    name: string | null;
    role: string;
    status: string;
    tenantId: string;
    createdAt: string;
    tenant: {
        name: string;
        slug: string;
    };
}

export default function PlatformUsersPage() {
    const { data: session } = useSession();
    const [users, setUsers] = useState<User[]>([]);
    const [tenants, setTenants] = useState<Tenant[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");

    // Modal states
    const [showUserModal, setShowUserModal] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [modalData, setModalData] = useState({
        email: "",
        password: "",
        name: "",
        tenantId: "",
        role: "TENANT_ADMIN",
        status: "active"
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [usersRes, tenantsRes] = await Promise.all([
                fetch("/api/platform/users"),
                fetch("/api/tenants")
            ]);

            if (usersRes.ok) {
                const data = await usersRes.json();
                setUsers(data.users || []);
            }

            if (tenantsRes.ok) {
                const data = await tenantsRes.json();
                setTenants(data.tenants || []);
            }
        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (user: User | null = null) => {
        if (user) {
            setEditingUser(user);
            setModalData({
                email: user.email,
                password: "", // Don't show existing password
                name: user.name || "",
                tenantId: user.tenantId,
                role: user.role,
                status: user.status
            });
        } else {
            setEditingUser(null);
            setModalData({
                email: "",
                password: "",
                name: "",
                tenantId: tenants[0]?.id || "",
                role: "TENANT_ADMIN",
                status: "active"
            });
        }
        setShowUserModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const url = editingUser ? `/api/platform/users/${editingUser.id}` : "/api/platform/users";
        const method = editingUser ? "PATCH" : "POST";

        try {
            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(modalData)
            });

            if (res.ok) {
                showToast('success', editingUser ? "Identity synchronized" : "Neural link established");
                fetchData();
                setShowUserModal(false);
            } else {
                const error = await res.json();
                showToast('error', error.error || "Failed to save user");
            }
        } catch (error) {
            console.error("Error saving user:", error);
            showToast('error', "System malfunction during save");
        }
    };

    const handleDelete = async (userId: string) => {
        if (!confirm("Are you sure you want to delete this user?")) return;

        try {
            const res = await fetch(`/api/platform/users/${userId}`, { method: "DELETE" });
            if (res.ok) {
                showToast('success', "Identity purged from system");
                fetchData();
            } else {
                const error = await res.json();
                showToast('error', error.error || "Failed to delete user");
            }
        } catch (error) {
            console.error("Error deleting user:", error);
            showToast('error', "System malfunction during purge");
        }
    };

    const filteredUsers = users.filter(user =>
        user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.tenant.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="max-w-7xl mx-auto space-y-10 animate-in fade-in duration-1000 pb-20">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-4">
                <div>
                    <h1 className="text-5xl font-black text-[var(--admin-text-primary)] mb-4 tracking-tighter uppercase italic leading-none">
                        Platform <span className="text-[var(--admin-text-muted)] font-400 opacity-50">Sentinels</span>
                    </h1>
                    <div className="flex items-center gap-3">
                        <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                        <p className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.3em] opacity-60">Neural Hierarchy Matrix Active</p>
                    </div>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="group relative px-10 py-5 bg-[var(--admin-text-primary)] text-[var(--admin-bg-surface)] font-black rounded-2xl shadow-2xl transition-all hover:scale-105 active:scale-95 text-[11px] tracking-[0.3em] uppercase overflow-hidden"
                >
                    <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <span className="relative z-10 flex items-center gap-3">
                        <span className="text-lg">＋</span> Establish Identity
                    </span>
                </button>
            </div>

            {/* Quick Intelligence Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-[var(--admin-bg-surface)] rounded-[2.5rem] p-8 border border-[var(--admin-border)] relative overflow-hidden group hover:shadow-2xl hover:shadow-indigo-500/5 transition-all duration-700">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500 opacity-5 -mr-12 -mt-12 rounded-full blur-3xl pointer-events-none" />
                    <div className="relative z-10">
                        <p className="text-[9px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.3em] mb-4 opacity-60 italic">Total Registered Subjects</p>
                        <div className="flex items-baseline gap-3">
                            <h3 className="text-5xl font-black text-[var(--admin-text-primary)] tracking-tighter">{users.length}</h3>
                            <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest bg-emerald-500/10 px-2 py-0.5 rounded-md">verified</span>
                        </div>
                    </div>
                    <div className="absolute bottom-6 right-8 text-6xl opacity-[0.03] group-hover:opacity-[0.08] group-hover:scale-110 transition-all duration-700 grayscale">👥</div>
                </div>

                <div className="bg-[var(--admin-bg-surface)] rounded-[2.5rem] p-8 border border-[var(--admin-border)] relative overflow-hidden group hover:shadow-2xl hover:shadow-emerald-500/5 transition-all duration-700">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500 opacity-5 -mr-12 -mt-12 rounded-full blur-3xl pointer-events-none" />
                    <div className="relative z-10">
                        <p className="text-[9px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.3em] mb-4 opacity-60 italic">Operational Status</p>
                        <div className="flex items-baseline gap-3">
                            <h3 className="text-5xl font-black text-emerald-500 tracking-tighter">{users.filter(u => u.status === 'active').length}</h3>
                            <span className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-widest opacity-40">active</span>
                        </div>
                    </div>
                    <div className="absolute bottom-6 right-8 text-6xl opacity-[0.03] group-hover:opacity-[0.08] group-hover:scale-110 transition-all duration-700 grayscale">🛡️</div>
                </div>

                <div className="bg-[var(--admin-bg-surface)] rounded-[2.5rem] p-8 border border-[var(--admin-border)] relative overflow-hidden group hover:shadow-2xl hover:shadow-amber-500/5 transition-all duration-700">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500 opacity-5 -mr-12 -mt-12 rounded-full blur-3xl pointer-events-none" />
                    <div className="relative z-10">
                        <p className="text-[9px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.3em] mb-4 opacity-60 italic">System Permissions</p>
                        <div className="flex items-baseline gap-3">
                            <h3 className="text-5xl font-black text-amber-500 tracking-tighter">{users.filter(u => u.role === 'SUPER_ADMIN').length}</h3>
                            <span className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-widest opacity-40">overseers</span>
                        </div>
                    </div>
                    <div className="absolute bottom-6 right-8 text-6xl opacity-[0.03] group-hover:opacity-[0.08] group-hover:scale-110 transition-all duration-700 grayscale">🔑</div>
                </div>
            </div>

            {/* Filter Terminal */}
            <div className="bg-[var(--admin-bg-surface)] rounded-[2.5rem] p-5 border border-[var(--admin-border)] flex flex-col md:flex-row gap-5 items-center relative overflow-hidden shadow-xl">
                <div className="absolute inset-0 pattern-bg opacity-5 pointer-events-none" />
                <div className="relative flex-1 w-full z-10">
                    <span className="absolute left-6 top-1/2 -translate-y-1/2 text-2xl filter grayscale opacity-40">🔍</span>
                    <input
                        type="text"
                        placeholder="Scan identities by email, designation or jurisdiction..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-[var(--admin-border)]/10 border-2 border-[var(--admin-border)] rounded-[1.5rem] py-5 pl-16 pr-8 text-xs font-black placeholder:text-[var(--admin-text-muted)] placeholder:opacity-40 uppercase tracking-widest outline-none focus:border-[var(--admin-primary)] focus:bg-[var(--admin-bg-surface)] transition-all shadow-inner italic"
                    />
                </div>
            </div>

            {/* Entity Table */}
            <div className="bg-[var(--admin-bg-surface)] rounded-[3rem] border border-[var(--admin-border)] shadow-2xl overflow-hidden relative">
                <div className="absolute inset-0 pattern-bg opacity-5 pointer-events-none" />
                <div className="overflow-x-auto relative z-10">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-[var(--admin-border)]/10 text-[10px] uppercase tracking-[0.2em] font-black text-[var(--admin-text-muted)] italic">
                                <th className="px-10 py-8">Principal Identity</th>
                                <th className="px-10 py-8">Jurisdiction Assignment</th>
                                <th className="px-10 py-8">Authorization Level</th>
                                <th className="px-10 py-8">Pulse Status</th>
                                <th className="px-10 py-8">Creation Sync</th>
                                <th className="px-10 py-8 text-right underline underline-offset-8 decoration-indigo-500/30">Directives</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--admin-border)]">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="px-10 py-32 text-center">
                                        <div className="w-16 h-16 border-4 border-[var(--admin-border)] border-t-[var(--admin-primary)] animate-spin rounded-full mx-auto mb-6 shadow-[0_0_20px_rgba(var(--admin-primary-rgb),0.2)]" />
                                        <p className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.4em] animate-pulse">Scanning Neural Hierarchy...</p>
                                    </td>
                                </tr>
                            ) : filteredUsers.map((user) => (
                                <tr key={user.id} className="hover:bg-[var(--admin-border)]/5 transition-all duration-300 group">
                                    <td className="px-10 py-8">
                                        <div className="flex items-center gap-5">
                                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[var(--admin-primary)]/20 to-[var(--admin-primary)]/5 border border-[var(--admin-primary)]/20 flex items-center justify-center font-black text-[var(--admin-primary)] text-lg shadow-inner italic">
                                                {user.name?.[0] || user.email[0].toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-black text-[var(--admin-text-primary)] text-xs uppercase tracking-widest italic leading-none mb-1.5">{user.name || "UNNAMED_ENTITY"}</p>
                                                <p className="text-[9px] text-[var(--admin-text-muted)] font-black uppercase tracking-tighter opacity-40">{user.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-10 py-8">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-[var(--admin-border)]/20 flex items-center justify-center grayscale group-hover:grayscale-0 transition-all duration-500 text-lg">🏢</div>
                                            <div>
                                                <p className="font-black text-[var(--admin-text-primary)] text-[11px] uppercase tracking-widest leading-none mb-1 group-hover:text-[var(--admin-primary)] transition-colors">{user.tenant.name}</p>
                                                <p className="text-[8px] text-[var(--admin-text-muted)] uppercase tracking-widest font-black opacity-40">{user.tenant.slug}.market_nexus</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-10 py-8">
                                        <span className={`px-5 py-2 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] border italic ${user.role === 'SUPER_ADMIN'
                                                ? 'bg-indigo-500/5 text-indigo-400 border-indigo-500/20 shadow-[0_0_15px_rgba(99,102,241,0.1)]'
                                                : 'bg-blue-500/5 text-blue-400 border-blue-500/20'
                                            }`}>
                                            {user.role.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td className="px-10 py-8">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-2.5 h-2.5 rounded-full ${user.status === 'active' ? 'bg-emerald-500 shadow-[0_0_12px_#10b981]' : 'bg-rose-500 animate-pulse'}`} />
                                            <span className="text-[10px] font-black uppercase tracking-widest italic">{user.status}</span>
                                        </div>
                                    </td>
                                    <td className="px-10 py-8 text-[10px] text-[var(--admin-text-muted)] font-black uppercase tracking-widest opacity-60">
                                        {new Date(user.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                    </td>
                                    <td className="px-10 py-8 text-right">
                                        <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-all duration-300">
                                            <button
                                                onClick={() => handleOpenModal(user)}
                                                className="w-10 h-10 flex items-center justify-center bg-[var(--admin-border)]/10 border border-[var(--admin-border)] rounded-xl hover:bg-[var(--admin-primary)] hover:text-white transition-all duration-500 text-sm"
                                                title="Override Parameters"
                                            >
                                                ⚙️
                                            </button>
                                            <button
                                                onClick={() => handleDelete(user.id)}
                                                className="w-10 h-10 flex items-center justify-center bg-[var(--admin-border)]/10 border border-[var(--admin-border)] rounded-xl hover:bg-rose-600 hover:text-white transition-all duration-500 text-sm"
                                                title="Purge Identity"
                                                disabled={user.id === (session?.user as any)?.id}
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal Terminal */}
            {showUserModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                    <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setShowUserModal(false)} />
                    <div className="relative w-full max-w-2xl bg-[var(--admin-bg-surface)] rounded-[3rem] border border-[var(--admin-border)] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500 max-h-[90vh] overflow-y-auto scrollbar-premium">
                        <div className="p-10 border-b border-[var(--admin-border)] flex justify-between items-center relative overflow-hidden">
                            <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-transparent via-[var(--admin-primary)] to-transparent opacity-20" />
                            <div className="relative z-10">
                                <h2 className="text-3xl font-black text-[var(--admin-text-primary)] tracking-tighter uppercase italic leading-tight">
                                    {editingUser ? "Configure <span className='font-400 opacity-50'>Parameters</span>" : "Establish <span className='font-400 opacity-50'>Neural Link</span>"}
                                </h2>
                                <p className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.3em] mt-2 opacity-60">
                                    {editingUser ? `Re-calibrating identity: ${editingUser.email}` : "Initializing high-level administrative sentinel"}
                                </p>
                            </div>
                            <button onClick={() => setShowUserModal(false)} className="w-12 h-12 rounded-2xl bg-[var(--admin-border)]/50 flex items-center justify-center text-[var(--admin-text-primary)] hover:bg-[var(--admin-primary)] hover:text-white transition-all font-bold relative z-10">✕</button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-10 space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-3">
                                    <label className="text-[9px] font-black text-[var(--admin-text-muted)] uppercase tracking-widest pl-4 opacity-60">Citizen Designation</label>
                                    <input
                                        type="text"
                                        value={modalData.name}
                                        onChange={(e) => setModalData({ ...modalData, name: e.target.value })}
                                        className="w-full bg-[var(--admin-border)]/10 border-2 border-[var(--admin-border)] rounded-2xl py-4 px-6 text-xs font-black uppercase tracking-widest outline-none focus:border-[var(--admin-primary)] focus:bg-[var(--admin-bg-surface)] transition-all italic shadow-inner"
                                        placeholder="Full Nomenclature"
                                    />
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[9px] font-black text-[var(--admin-text-muted)] uppercase tracking-widest pl-4 opacity-60">Vector address</label>
                                    <input
                                        type="email"
                                        value={modalData.email}
                                        onChange={(e) => setModalData({ ...modalData, email: e.target.value })}
                                        className="w-full bg-[var(--admin-border)]/10 border-2 border-[var(--admin-border)] rounded-2xl py-4 px-6 text-xs font-black uppercase tracking-widest outline-none focus:border-[var(--admin-primary)] focus:bg-[var(--admin-bg-surface)] transition-all shadow-inner"
                                        placeholder="identity@matrix.net"
                                        required
                                    />
                                </div>
                            </div>

                            {!editingUser && (
                                <div className="space-y-3">
                                    <label className="text-[9px] font-black text-[var(--admin-text-muted)] uppercase tracking-widest pl-4 opacity-60">Jurisdiction domain</label>
                                    <select
                                        value={modalData.tenantId}
                                        onChange={(e) => setModalData({ ...modalData, tenantId: e.target.value })}
                                        className="w-full bg-[var(--admin-border)]/10 border-2 border-[var(--admin-border)] rounded-2xl py-4 px-6 text-xs font-black uppercase tracking-widest outline-none focus:border-[var(--admin-primary)] focus:bg-[var(--admin-bg-surface)] appearance-none transition-all shadow-inner"
                                        required
                                    >
                                        <option value="" disabled>Select Operational Jurisdiction</option>
                                        {tenants.map(t => (
                                            <option key={t.id} value={t.id}>{t.name} [{t.slug.toUpperCase()}]</option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div className="space-y-3">
                                <label className="text-[9px] font-black text-[var(--admin-text-muted)] uppercase tracking-widest pl-4 opacity-60">
                                    {editingUser ? "Emergency Reset Payload" : "Initial Security cipher"}
                                </label>
                                <input
                                    type="password"
                                    value={modalData.password}
                                    onChange={(e) => setModalData({ ...modalData, password: e.target.value })}
                                    className="w-full bg-[var(--admin-border)]/10 border-2 border-[var(--admin-border)] rounded-2xl py-4 px-6 text-xs font-black tracking-[0.5em] outline-none focus:border-[var(--admin-primary)] focus:bg-[var(--admin-bg-surface)] transition-all shadow-inner"
                                    placeholder="••••••••"
                                    required={!editingUser}
                                />
                                {editingUser && <p className="text-[8px] font-black text-rose-500 uppercase tracking-widest pl-4 italic">Leave blank to maintain current matrix state</p>}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-3">
                                    <label className="text-[9px] font-black text-[var(--admin-text-muted)] uppercase tracking-widest pl-4 opacity-60">Authority Vector</label>
                                    <select
                                        value={modalData.role}
                                        onChange={(e) => setModalData({ ...modalData, role: e.target.value })}
                                        className="w-full bg-[var(--admin-border)]/10 border-2 border-[var(--admin-border)] rounded-2xl py-4 px-6 text-xs font-black uppercase tracking-widest outline-none focus:border-[var(--admin-primary)] focus:bg-[var(--admin-bg-surface)] appearance-none transition-all shadow-inner"
                                    >
                                        <option value="TENANT_ADMIN">Node Administrator</option>
                                        <option value="SUPER_ADMIN">System Prime Overseer</option>
                                    </select>
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[9px] font-black text-[var(--admin-text-muted)] uppercase tracking-widest pl-4 opacity-60">Neural Integrity</label>
                                    <select
                                        value={modalData.status}
                                        onChange={(e) => setModalData({ ...modalData, status: e.target.value })}
                                        className="w-full bg-[var(--admin-border)]/10 border-2 border-[var(--admin-border)] rounded-2xl py-4 px-6 text-xs font-black uppercase tracking-widest outline-none focus:border-[var(--admin-primary)] focus:bg-[var(--admin-bg-surface)] appearance-none transition-all shadow-inner"
                                    >
                                        <option value="active">Active Spectrum</option>
                                        <option value="inactive">Dormant State</option>
                                    </select>
                                </div>
                            </div>

                            <div className="pt-8">
                                <button type="submit" className="group relative w-full py-6 bg-[var(--admin-text-primary)] text-[var(--admin-bg-surface)] font-black rounded-3xl shadow-2xl transition-all hover:scale-[1.02] active:scale-95 text-[11px] tracking-[0.4em] uppercase overflow-hidden italic shadow-indigo-500/10">
                                    <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                    {editingUser ? "Synchronize Matrix" : "Establish Neural Presence"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
