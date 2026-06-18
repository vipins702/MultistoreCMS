import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export interface AdminContext {
    userId: string;
    role: string;
    /** The tenant this request is allowed to operate on. */
    tenantId: string;
}

/**
 * Require any valid CMS admin session without locking to a specific tenant.
 * Use this for routes that identify the resource by `id` (not tenantId) — you
 * fetch the resource, then call `assertTenantOwns(ctx, resource.tenantId)`.
 */
export async function requireAdmin(): Promise<
    { ctx: AdminContext } | { error: NextResponse }
> {
    const session = await getServerSession(authOptions);
    const user = session?.user as any;
    if (!user) {
        return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
    }
    const role = user.role as string;
    if (role !== "SUPER_ADMIN" && role !== "TENANT_ADMIN") {
        return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
    }
    return { ctx: { userId: user.id, role, tenantId: user.tenantId || "" } };
}

/**
 * After fetching a resource by id, confirm the caller may access it.
 * TENANT_ADMIN must own it; SUPER_ADMIN may access any tenant's resources.
 */
export function assertTenantOwns(
    ctx: AdminContext,
    resourceTenantId: string
): NextResponse | null {
    if (ctx.role === "SUPER_ADMIN") return null; // allowed
    if (ctx.tenantId !== resourceTenantId) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return null;
}

/**
 * Authorize an admin/CMS API request and resolve the tenant it may act on.
 *
 * Security model:
 *  - The caller MUST have a valid CMS session (User table). Storefront
 *    customers cannot reach these endpoints.
 *  - A TENANT_ADMIN is locked to their own `tenantId`. Any `requestedTenantId`
 *    that differs is rejected — they can never read or write another store.
 *  - A SUPER_ADMIN may act on any tenant, so a `requestedTenantId` is honored
 *    (and required, since they have no single home tenant to default to).
 *
 * Never derive the tenant from raw client input without passing it through
 * here — that was the original cross-tenant (IDOR) hole.
 */
export async function requireTenant(
    requestedTenantId?: string | null
): Promise<{ ctx: AdminContext } | { error: NextResponse }> {
    const session = await getServerSession(authOptions);
    const user = session?.user as any;

    if (!user) {
        return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
    }

    const role = user.role as string;
    const sessionTenantId = user.tenantId as string | undefined;

    if (role === "SUPER_ADMIN") {
        const tenantId = requestedTenantId || sessionTenantId;
        if (!tenantId) {
            return {
                error: NextResponse.json(
                    { error: "tenantId is required" },
                    { status: 400 }
                ),
            };
        }
        return { ctx: { userId: user.id, role, tenantId } };
    }

    if (role === "TENANT_ADMIN") {
        if (!sessionTenantId) {
            return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
        }
        // Lock to their own tenant; reject attempts to target another store.
        if (requestedTenantId && requestedTenantId !== sessionTenantId) {
            return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
        }
        return { ctx: { userId: user.id, role, tenantId: sessionTenantId } };
    }

    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
}
