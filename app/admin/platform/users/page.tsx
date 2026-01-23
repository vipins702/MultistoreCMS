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
                showToast('success', editingUser ? "User updated successfully" : "User created successfully");
                fetchData();
                setShowUserModal(false);
            } else {
                const error = await res.json();
                showToast('error', error.error || "Failed to save user");
            }
        } catch (error) {
            console.error("Error saving user:", error);
            showToast('error', "Failed to save user settings");
        }
    };

    const handleDelete = async (userId: string) => {
        if (!confirm("Are you sure you want to delete this user?")) return;

        try {
            const res = await fetch(`/api/platform/users/${userId}`, { method: "DELETE" });
            if (res.ok) {
                showToast('success', "User deleted successfully");
                fetchData();
            } else {
                const error = await res.json();
                showToast('error', error.error || "Failed to delete user");
            }
        } catch (error) {
            console.error("Error deleting user:", error);
            showToast('error', "Failed to delete user");
        }
    };

    const filteredUsers = users.filter(user =>
        user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.tenant.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="max-w-7xl mx-auto space-y-10 animate-in fade-in duration-700 pb-16">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-4">
                <div className="animate-in fade-in slide-in-from-left duration-700">
                    <h1 className="text-4xl font-800 text-slate-900 mb-2 tracking-tight">
                        User Management
                    </h1>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-indigo-500" />
                        <p className="text-[10px] font-700 text-slate-400 uppercase tracking-widest leading-none">Manage platform administrators and store owners</p>
                    </div>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="px-10 py-4 bg-indigo-600 text-white font-800 rounded-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 active:scale-95 transition-all text-[10px] uppercase tracking-widest"
                >
                    <span className="flex items-center gap-2">
                        <span className="text-lg">＋</span> Create User
                    </span>
                </button>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm relative overflow-hidden group">
                    <div className="relative z-10">
                        <p className="text-[10px] font-800 text-slate-400 uppercase tracking-widest mb-4">Total Platform Users</p>
                        <div className="flex items-baseline gap-3">
                            <h3 className="text-4xl font-800 text-slate-900 tracking-tight">{users.length}</h3>
                            <span className="text-[10px] font-800 text-emerald-600 uppercase tracking-widest bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">Verified</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm relative overflow-hidden group">
                    <div className="relative z-10">
                        <p className="text-[10px] font-800 text-slate-400 uppercase tracking-widest mb-4">Active Accounts</p>
                        <div className="flex items-baseline gap-3">
                            <h3 className="text-4xl font-800 text-emerald-600 tracking-tight">{users.filter(u => u.status === 'active').length}</h3>
                            <span className="text-[10px] font-800 text-slate-400 uppercase tracking-widest border border-slate-100 px-2 py-0.5 rounded-md">Online</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm relative overflow-hidden group">
                    <div className="relative z-10">
                        <p className="text-[10px] font-800 text-slate-400 uppercase tracking-widest mb-4">System Super Admins</p>
                        <div className="flex items-baseline gap-3">
                            <h3 className="text-4xl font-800 text-indigo-600 tracking-tight">{users.filter(u => u.role === 'SUPER_ADMIN').length}</h3>
                            <span className="text-[10px] font-800 text-slate-400 uppercase tracking-widest border border-slate-100 px-2 py-0.5 rounded-md">High-Level</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filter Terminal */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200 flex flex-col md:flex-row gap-5 items-center relative overflow-hidden shadow-sm">
                <div className="relative flex-1 w-full z-10">
                    <span className="absolute left-6 top-1/2 -translate-y-1/2 text-xl opacity-40">🔍</span>
                    <input
                        type="text"
                        placeholder="Search by name, email or tenant store..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-4 pl-16 pr-8 text-xs font-700 placeholder:text-slate-400 uppercase tracking-widest outline-none focus:border-indigo-500 focus:bg-white transition-all shadow-sm"
                    />
                </div>
            </div>

            {/* Entity Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden relative">
                <div className="overflow-x-auto relative z-10">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-100 text-[10px] uppercase tracking-wider font-800 text-slate-400">
                                <th className="px-10 py-6">User Profile</th>
                                <th className="px-10 py-6">Tenant Store</th>
                                <th className="px-10 py-6">System Role</th>
                                <th className="px-10 py-6">Status</th>
                                <th className="px-10 py-6">Date Created</th>
                                <th className="px-10 py-6 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="px-10 py-32 text-center text-slate-400">
                                        <div className="w-12 h-12 border-4 border-slate-100 border-t-indigo-600 animate-spin rounded-full mx-auto mb-6" />
                                        <p className="text-[10px] font-800 uppercase tracking-widest">Loading User Directory...</p>
                                    </td>
                                </tr>
                            ) : filteredUsers.map((user) => (
                                <tr key={user.id} className="hover:bg-slate-50/50 transition-all duration-300 group">
                                    <td className="px-10 py-6">
                                        <div className="flex items-center gap-5">
                                            <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center font-800 text-slate-600 text-base shadow-sm group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                                                {user.name?.[0] || user.email[0].toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-800 text-slate-700 text-xs uppercase tracking-tight leading-none mb-1.5">{user.name || "UNNAMED USER"}</p>
                                                <p className="text-[10px] text-slate-400 font-700 uppercase tracking-tight">{user.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-10 py-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-sm border border-slate-200 group-hover:bg-indigo-50 group-hover:border-indigo-100 transition-all duration-300">🏢</div>
                                            <div>
                                                <p className="font-800 text-slate-700 text-[11px] uppercase tracking-wider leading-none mb-1 group-hover:text-indigo-600 transition-colors">{user.tenant.name}</p>
                                                <p className="text-[8px] text-slate-400 uppercase tracking-widest font-700">{user.tenant.slug}.store</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-10 py-6">
                                        <span className={`px-3 py-1 rounded-lg text-[10px] font-800 uppercase tracking-widest border ${user.role === 'SUPER_ADMIN'
                                            ? 'bg-indigo-50 text-indigo-600 border-indigo-100'
                                            : 'bg-slate-50 text-slate-600 border-slate-200'
                                            }`}>
                                            {user.role.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td className="px-10 py-6">
                                        <div className="flex items-center gap-2">
                                            <div className={`w-1.5 h-1.5 rounded-full ${user.status === 'active' ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                                            <span className="text-[10px] font-800 uppercase tracking-widest text-slate-500">{user.status}</span>
                                        </div>
                                    </td>
                                    <td className="px-10 py-6 text-[10px] text-slate-400 font-700 uppercase tracking-widest">
                                        {new Date(user.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                    </td>
                                    <td className="px-10 py-6 text-right">
                                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                                            <button
                                                onClick={() => handleOpenModal(user)}
                                                className="w-10 h-10 flex items-center justify-center bg-white border border-slate-200 rounded-xl hover:bg-indigo-600 hover:text-white transition-all duration-300 text-sm shadow-sm"
                                                title="Edit User"
                                            >
                                                ⚙️
                                            </button>
                                            <button
                                                onClick={() => handleDelete(user.id)}
                                                className="w-10 h-10 flex items-center justify-center bg-white border border-slate-200 rounded-xl hover:bg-rose-600 hover:text-white transition-all duration-300 text-sm shadow-sm"
                                                title="Delete User"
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

            {/* User Modal */}
            {showUserModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowUserModal(false)} />
                    <div className="relative w-full max-w-2xl bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 max-h-[90vh] overflow-y-auto">
                        <div className="p-10 border-b border-slate-100 flex justify-between items-center">
                            <div>
                                <h2 className="text-2xl font-800 text-slate-900 tracking-tight uppercase">
                                    {editingUser ? "Edit User Account" : "Create New User"}
                                </h2>
                                <p className="text-[10px] font-800 text-slate-400 uppercase tracking-widest mt-2">
                                    {editingUser ? `Updating account for: ${editingUser.email}` : "Configure platform administrator access"}
                                </p>
                            </div>
                            <button onClick={() => setShowUserModal(false)} className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 hover:bg-indigo-600 hover:text-white transition-all font-bold">✕</button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-10 space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-800 text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                                    <input
                                        type="text"
                                        value={modalData.name}
                                        onChange={(e) => setModalData({ ...modalData, name: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-4 px-6 text-xs font-700 uppercase tracking-widest outline-none focus:border-indigo-500 focus:bg-white transition-all shadow-sm"
                                        placeholder="Enter full name"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-800 text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                                    <input
                                        type="email"
                                        value={modalData.email}
                                        onChange={(e) => setModalData({ ...modalData, email: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-4 px-6 text-xs font-700 uppercase tracking-widest outline-none focus:border-indigo-500 focus:bg-white transition-all shadow-sm"
                                        placeholder="user@example.com"
                                        required
                                    />
                                </div>
                            </div>

                            {!editingUser && (
                                <div className="space-y-2">
                                    <label className="text-[10px] font-800 text-slate-400 uppercase tracking-widest ml-1">Tenant Store Assignment</label>
                                    <select
                                        value={modalData.tenantId}
                                        onChange={(e) => setModalData({ ...modalData, tenantId: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-4 px-6 text-xs font-800 uppercase tracking-widest outline-none focus:border-indigo-500 focus:bg-white appearance-none transition-all shadow-sm"
                                        required
                                    >
                                        <option value="" disabled>Select a store</option>
                                        {tenants.map(t => (
                                            <option key={t.id} value={t.id}>{t.name} ({t.slug.toUpperCase()})</option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div className="space-y-2">
                                <label className="text-[10px] font-800 text-slate-400 uppercase tracking-widest ml-1">
                                    {editingUser ? "Reset Password (Optional)" : "Account Password"}
                                </label>
                                <input
                                    type="password"
                                    value={modalData.password}
                                    onChange={(e) => setModalData({ ...modalData, password: e.target.value })}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-4 px-6 text-xs font-700 tracking-[0.2em] outline-none focus:border-indigo-500 focus:bg-white transition-all shadow-sm"
                                    placeholder="••••••••"
                                    required={!editingUser}
                                />
                                {editingUser && <p className="text-[8px] font-800 text-slate-400 uppercase tracking-widest ml-1">Leave blank to keep existing password</p>}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-800 text-slate-400 uppercase tracking-widest ml-1">System Role</label>
                                    <select
                                        value={modalData.role}
                                        onChange={(e) => setModalData({ ...modalData, role: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-4 px-6 text-xs font-800 uppercase tracking-widest outline-none focus:border-indigo-500 focus:bg-white appearance-none transition-all shadow-sm"
                                    >
                                        <option value="TENANT_ADMIN">Store Administrator</option>
                                        <option value="SUPER_ADMIN">Platform Super Admin</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-800 text-slate-400 uppercase tracking-widest ml-1">Account Status</label>
                                    <select
                                        value={modalData.status}
                                        onChange={(e) => setModalData({ ...modalData, status: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-4 px-6 text-xs font-800 uppercase tracking-widest outline-none focus:border-indigo-500 focus:bg-white appearance-none transition-all shadow-sm"
                                    >
                                        <option value="active">Active Account</option>
                                        <option value="inactive">Suspended</option>
                                    </select>
                                </div>
                            </div>

                            <div className="pt-6">
                                <button type="submit" className="w-full py-5 bg-indigo-600 text-white font-800 rounded-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 active:scale-[0.98] transition-all text-[11px] uppercase tracking-widest">
                                    {editingUser ? "Save User Changes" : "Create User Account"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
