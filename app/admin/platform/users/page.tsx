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
        <div className="space-y-8 animate-in fade-in duration-700">
            {/* Header section with Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass-card rounded-[2rem] p-8 border border-[var(--admin-border)] relative overflow-hidden group">
                    <div className="relative z-10">
                        <p className="text-[10px] font-900 text-[var(--admin-text-muted)] uppercase tracking-widest mb-2">Total System Users</p>
                        <h3 className="text-4xl font-black text-[var(--admin-text-primary)]">{users.length}</h3>
                    </div>
                    <div className="absolute top-0 right-0 p-8 text-6xl opacity-10 group-hover:scale-110 transition-transform">👥</div>
                </div>
                <div className="glass-card rounded-[2rem] p-8 border border-[var(--admin-border)] relative overflow-hidden group">
                    <div className="relative z-10">
                        <p className="text-[10px] font-900 text-[var(--admin-text-muted)] uppercase tracking-widest mb-2">Active Admins</p>
                        <h3 className="text-4xl font-black text-emerald-500">{users.filter(u => u.status === 'active').length}</h3>
                    </div>
                    <div className="absolute top-0 right-0 p-8 text-6xl opacity-10 group-hover:scale-110 transition-transform">🛡️</div>
                </div>
                <div className="flex items-center justify-end">
                    <button
                        onClick={() => handleOpenModal()}
                        className="btn-primary py-4 px-8 rounded-2xl flex items-center gap-3 transition-luxury"
                    >
                        <span className="text-xl">➕</span>
                        <span className="font-bold">Register New User</span>
                    </button>
                </div>
            </div>

            {/* Console Filters */}
            <div className="glass-card rounded-[2.5rem] p-4 border border-[var(--admin-border)] flex flex-col md:flex-row gap-4 items-center">
                <div className="relative flex-1 w-full">
                    <span className="absolute left-6 top-1/2 -translate-y-1/2 text-xl opacity-30">🔍</span>
                    <input
                        type="text"
                        placeholder="Scan users by email, name or tenant..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-16 pr-6 text-sm font-bold placeholder:text-[var(--admin-text-muted)] outline-none focus:border-[var(--admin-primary)] transition-all"
                    />
                </div>
            </div>

            {/* Users Matrix */}
            <div className="glass-card rounded-[3rem] border border-[var(--admin-border)] overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-white/5 text-[10px] uppercase tracking-[0.2em] font-black text-[var(--admin-text-muted)]">
                            <th className="px-8 py-6">Identity</th>
                            <th className="px-8 py-6">Tenant Assignment</th>
                            <th className="px-8 py-6">Access Level</th>
                            <th className="px-8 py-6">Status</th>
                            <th className="px-8 py-6">Created</th>
                            <th className="px-8 py-6 text-right">Commands</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--admin-border)]">
                        {loading ? (
                            <tr>
                                <td colSpan={6} className="px-8 py-20 text-center">
                                    <div className="w-12 h-12 border-4 border-t-transparent animate-spin rounded-full border-[var(--admin-primary)] mx-auto mb-4" />
                                    <p className="text-xs font-bold text-[var(--admin-text-muted)] uppercase tracking-widest">Scanning User Matrix...</p>
                                </td>
                            </tr>
                        ) : filteredUsers.map((user) => (
                            <tr key={user.id} className="hover:bg-white/5 transition-colors group">
                                <td className="px-8 py-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-[var(--admin-primary)]/10 flex items-center justify-center font-black text-[var(--admin-primary)]">
                                            {user.name?.[0] || user.email[0].toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="font-bold text-[var(--admin-text-primary)]">{user.name || "Unnamed User"}</p>
                                            <p className="text-xs text-[var(--admin-text-muted)]">{user.email}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-8 py-6">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xl">🏢</span>
                                        <div>
                                            <p className="text-sm font-bold text-[var(--admin-text-primary)]">{user.tenant.name}</p>
                                            <p className="text-[10px] text-[var(--admin-text-muted)] uppercase font-black">{user.tenant.slug}.localhost</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-8 py-6">
                                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${user.role === 'SUPER_ADMIN' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-blue-500/20 text-blue-400'
                                        }`}>
                                        {user.role.replace('_', ' ')}
                                    </span>
                                </td>
                                <td className="px-8 py-6">
                                    <div className="flex items-center gap-2">
                                        <div className={`w-2 h-2 rounded-full ${user.status === 'active' ? 'bg-emerald-500 shadow-[0_0_10px_#10b981]' : 'bg-rose-500'}`} />
                                        <span className="text-xs font-bold capitalize">{user.status}</span>
                                    </div>
                                </td>
                                <td className="px-8 py-6 text-xs text-[var(--admin-text-muted)] font-medium">
                                    {new Date(user.createdAt).toLocaleDateString()}
                                </td>
                                <td className="px-8 py-6 text-right">
                                    <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => handleOpenModal(user)}
                                            className="p-3 bg-white/5 border border-white/10 rounded-xl hover:border-[var(--admin-primary)] hover:text-[var(--admin-primary)] transition-all"
                                            title="Edit User / Reset Password"
                                        >
                                            ⚙️
                                        </button>
                                        <button
                                            onClick={() => handleDelete(user.id)}
                                            className="p-3 bg-white/5 border border-white/10 rounded-xl hover:border-rose-500 hover:text-rose-500 transition-all"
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

            {/* Modal Matrix */}
            {showUserModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                    <div className="absolute inset-0 bg-black/80 backdrop-blur-xl" onClick={() => setShowUserModal(false)} />
                    <div className="relative w-full max-w-2xl bg-[var(--admin-bg-surface)] rounded-[3rem] border border-[var(--admin-border)] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500">
                        <div className="p-10 border-b border-[var(--admin-border)] flex justify-between items-center">
                            <div>
                                <h2 className="text-3xl font-black text-[var(--admin-text-primary)] tracking-tight">
                                    {editingUser ? "Configure Identity" : "New Neural Link"}
                                </h2>
                                <p className="text-sm text-[var(--admin-text-muted)] font-medium mt-1">
                                    {editingUser ? `Updating access for ${editingUser.email}` : "Establish a new administrative link"}
                                </p>
                            </div>
                            <button onClick={() => setShowUserModal(false)} className="text-2xl opacity-50 hover:opacity-100">✕</button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-10 space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-widest pl-4">Full Name</label>
                                    <input
                                        type="text"
                                        value={modalData.name}
                                        onChange={(e) => setModalData({ ...modalData, name: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm outline-none focus:border-[var(--admin-primary)]"
                                        placeholder="e.g. John Doe"
                                    />
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-widest pl-4">Email Address</label>
                                    <input
                                        type="email"
                                        value={modalData.email}
                                        onChange={(e) => setModalData({ ...modalData, email: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm outline-none focus:border-[var(--admin-primary)]"
                                        placeholder="user@example.com"
                                        required
                                    />
                                </div>
                            </div>

                            {!editingUser && (
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-widest pl-4">Source Tenant</label>
                                    <select
                                        value={modalData.tenantId}
                                        onChange={(e) => setModalData({ ...modalData, tenantId: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm outline-none focus:border-[var(--admin-primary)]"
                                        required
                                    >
                                        <option value="" disabled>Select Tenant Assignment</option>
                                        {tenants.map(t => (
                                            <option key={t.id} value={t.id}>{t.name} ({t.slug})</option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-widest pl-4">
                                    {editingUser ? "New Password (Leave blank to keep current)" : "Access Password"}
                                </label>
                                <input
                                    type="password"
                                    value={modalData.password}
                                    onChange={(e) => setModalData({ ...modalData, password: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm outline-none focus:border-[var(--admin-primary)]"
                                    placeholder="••••••••"
                                    required={!editingUser}
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-widest pl-4">Access Level</label>
                                    <select
                                        value={modalData.role}
                                        onChange={(e) => setModalData({ ...modalData, role: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm outline-none focus:border-[var(--admin-primary)]"
                                    >
                                        <option value="TENANT_ADMIN">Tenant Administrator</option>
                                        <option value="SUPER_ADMIN">System Super Admin</option>
                                    </select>
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-widest pl-4">Neural Status</label>
                                    <select
                                        value={modalData.status}
                                        onChange={(e) => setModalData({ ...modalData, status: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm outline-none focus:border-[var(--admin-primary)]"
                                    >
                                        <option value="active">Operational (Active)</option>
                                        <option value="inactive">De-authorized (Inactive)</option>
                                    </select>
                                </div>
                            </div>

                            <div className="pt-6">
                                <button type="submit" className="w-full btn-primary py-5 rounded-[1.5rem] font-black text-sm uppercase tracking-widest transition-luxury">
                                    {editingUser ? "Synchronize Updates" : "Establish Neural Link"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
