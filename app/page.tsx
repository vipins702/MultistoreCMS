import Link from "next/link";
import prisma from "@/lib/prisma";

export default async function PlatformLanding() {
  // Get all tenants for selection
  const tenants = await prisma.tenant.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Header */}
      <nav className="glass border-b border-slate-200/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl gradient-primary flex items-center justify-center shadow-icon">
                <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-800 text-slate-800">MetaStore</h1>
                <p className="text-xs text-slate-500 font-600">Multi-Tenant E-Commerce Platform</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Link
                href="/login"
                className="px-6 py-2.5 text-slate-700 font-700 rounded-xl hover:bg-slate-100 transition-all text-sm"
              >
                Login
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center fade-in mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 rounded-full mb-8">
              <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></span>
              <span className="text-sm font-700 text-indigo-600 uppercase tracking-wider">Platform Dashboard</span>
            </div>

            <h1 className="text-7xl font-800 text-slate-900 mb-6 leading-tight">
              Choose Your
              <br />
              <span className="gradient-text">Destination</span>
            </h1>

            <p className="text-xl text-slate-600 font-500 max-w-3xl mx-auto mb-12">
              Access tenant storefronts, manage your store, or access platform administration.
            </p>
          </div>

          {/* Main Actions */}
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto mb-16">
            {/* Super Admin */}
            <Link
              href="/admin"
              className="group p-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl shadow-2xl hover:shadow-primary transition-all hover:scale-105"
            >
              <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h3 className="text-2xl font-800 text-white mb-3">CMS Admin</h3>
              <p className="text-indigo-100 font-500">
                Manage stores, products, orders, and platform settings.
              </p>
              <div className="mt-6 flex items-center text-white font-700">
                <span>Access Dashboard</span>
                <svg className="w-5 h-5 ml-2 group-hover:translate-x-2 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </div>
            </Link>

            {/* Tenant Stores */}
            <div className="p-8 bg-white rounded-3xl border-2 border-slate-200 shadow-card">
              <div className="w-16 h-16 gradient-emerald rounded-2xl flex items-center justify-center mb-6 shadow-icon">
                <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h3 className="text-2xl font-800 text-slate-900 mb-3">Tenant Stores</h3>
              <p className="text-slate-600 font-500 mb-6">
                Browse and access active tenant storefronts.
              </p>
              <p className="text-sm text-slate-500 font-600">
                {tenants.length} Active {tenants.length === 1 ? 'Store' : 'Stores'}
              </p>
            </div>

            {/* Documentation */}
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="group p-8 bg-white rounded-3xl border-2 border-slate-200 hover:border-slate-300 shadow-card hover:shadow-card-hover transition-all"
            >
              <div className="w-16 h-16 gradient-blue rounded-2xl flex items-center justify-center mb-6 shadow-icon group-hover:scale-110 transition-transform">
                <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-2xl font-800 text-slate-900 mb-3">Documentation</h3>
              <p className="text-slate-600 font-500">
                Learn how to use the platform and build your store.
              </p>
              <div className="mt-6 flex items-center text-indigo-600 font-700">
                <span>View Docs</span>
                <svg className="w-5 h-5 ml-2 group-hover:translate-x-2 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </div>
            </a>
          </div>

          {/* Tenant List */}
          {tenants.length > 0 && (
            <div className="max-w-6xl mx-auto">
              <h2 className="text-3xl font-800 text-slate-900 mb-8">Active Stores</h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tenants.map((tenant) => (
                  <Link
                    key={tenant.id}
                    href={`/store/${tenant.slug}`}
                    className="group p-6 bg-white rounded-2xl border-2 border-slate-200 hover:border-indigo-500 transition-all hover:shadow-card-hover"
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl shadow-sm"
                        style={{ background: tenant.primaryColor || '#6366f1' }}
                      >
                        {tenant.logo || '🏪'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-800 text-slate-900 mb-1 truncate group-hover:text-indigo-600 transition-colors">
                          {tenant.name}
                        </h3>
                        <p className="text-sm text-slate-500 font-600">/{tenant.slug}</p>
                        <div className="mt-3 inline-flex items-center gap-1 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-xs font-700">
                          <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                          Active
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {tenants.length === 0 && (
            <div className="text-center py-16">
              <div className="text-6xl mb-6">🏪</div>
              <h3 className="text-2xl font-800 text-slate-900 mb-4">No Stores Yet</h3>
              <p className="text-slate-600 font-500 mb-8">Create your first store to get started</p>
              <Link
                href="/admin"
                className="inline-block px-8 py-4 gradient-primary text-white font-800 rounded-2xl shadow-primary hover:scale-105 transition-all"
              >
                Create Store
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-icon">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <span className="text-sm font-700 text-slate-600">© 2026 MetaStore Platform</span>
            </div>
            <div className="flex items-center gap-6">
              <Link href="/admin" className="text-sm font-600 text-slate-500 hover:text-slate-700">
                Admin
              </Link>
              <Link href="/login" className="text-sm font-600 text-slate-500 hover:text-slate-700">
                Login
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
