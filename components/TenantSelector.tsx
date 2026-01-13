"use client";

import { useTenant } from "@/contexts/TenantContext";
import { useState } from "react";

export default function TenantSelector() {
    const { selectedTenantId, setSelectedTenantId, allTenants } = useTenant();
    const [isOpen, setIsOpen] = useState(false);

    const selectedTenant = allTenants.find((t) => t.id === selectedTenantId);

    if (allTenants.length === 0) {
        return null;
    }

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-3 px-4 py-3 bg-white rounded-xl border-2 border-indigo-200 hover:border-indigo-400 transition-all shadow-sm"
            >
                <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-xl shadow-sm"
                    style={{ background: selectedTenant?.primaryColor || "#6366f1" }}
                >
                    {selectedTenant?.logo || "🏪"}
                </div>
                <div className="text-left">
                    <p className="text-sm font-700 text-slate-800 leading-none">
                        {selectedTenant?.name || "Select Store"}
                    </p>
                    <p className="text-xs text-slate-500 font-600 mt-1">
                        {allTenants.length} {allTenants.length === 1 ? "Store" : "Stores"}
                    </p>
                </div>
                <svg
                    className={`w-5 h-5 text-slate-600 transition-transform ${isOpen ? "rotate-180" : ""
                        }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                    />
                </svg>
            </button>

            {isOpen && (
                <>
                    <div
                        className="fixed inset-0 z-40"
                        onClick={() => setIsOpen(false)}
                    />
                    <div className="absolute top-full right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 py-2 z-50 max-h-96 overflow-y-auto">
                        <div className="px-4 py-3 border-b border-slate-100">
                            <p className="text-xs font-700 text-slate-400 uppercase tracking-wider">
                                Select Tenant Store
                            </p>
                        </div>

                        {allTenants.map((tenant) => (
                            <button
                                key={tenant.id}
                                onClick={() => {
                                    setSelectedTenantId(tenant.id);
                                    setIsOpen(false);
                                }}
                                className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-indigo-50 transition-colors ${selectedTenantId === tenant.id ? "bg-indigo-50" : ""
                                    }`}
                            >
                                <div
                                    className="w-10 h-10 rounded-lg flex items-center justify-center text-xl shadow-sm flex-shrink-0"
                                    style={{ background: tenant.primaryColor || "#6366f1" }}
                                >
                                    {tenant.logo || "🏪"}
                                </div>
                                <div className="flex-1 text-left min-w-0">
                                    <p className="text-sm font-700 text-slate-800 truncate">
                                        {tenant.name}
                                    </p>
                                    <p className="text-xs text-slate-500 font-600 truncate">
                                        /{tenant.slug}
                                    </p>
                                </div>
                                {selectedTenantId === tenant.id && (
                                    <svg
                                        className="w-5 h-5 text-indigo-600 flex-shrink-0"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M5 13l4 4L19 7"
                                        />
                                    </svg>
                                )}
                            </button>
                        ))}

                        <div className="px-4 py-3 border-t border-slate-100 mt-2">
                            <a
                                href="/store"
                                className="block px-4 py-2 text-sm font-700 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors text-center"
                            >
                                + Create New Store
                            </a>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
