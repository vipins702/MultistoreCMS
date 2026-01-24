import { NextRequest, NextResponse } from "next/server";
import { verifyCustomerMagicLink } from "@/lib/customer-auth";
import { cookies } from "next/headers";
import prisma from "@/lib/prisma";
import { encode } from "next-auth/jwt";

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const token = searchParams.get("token");
        const email = searchParams.get("email");
        const tenantSlug = searchParams.get("tenant");
        const callbackUrl = searchParams.get("callbackUrl") || `/store/${tenantSlug}`;

        if (!token || !email || !tenantSlug) {
            return NextResponse.redirect(
                new URL(`/store/${tenantSlug}/login?error=Invalid link`, request.url)
            );
        }

        const result = await verifyCustomerMagicLink(email, token, tenantSlug);

        if (!result.success) {
            return NextResponse.redirect(
                new URL(`/store/${tenantSlug}/login?error=${encodeURIComponent(result.error || 'Invalid link')}`, request.url)
            );
        }

        // Get customer data
        const tenant = await prisma.tenant.findUnique({ where: { slug: tenantSlug } });
        const customer = await prisma.customer.findUnique({
            where: { id: result.customerId }
        });

        if (!customer || !tenant) {
            return NextResponse.redirect(
                new URL(`/store/${tenantSlug}/login?error=Account not found`, request.url)
            );
        }

        // Create JWT session token
        const sessionToken = await encode({
            token: {
                id: customer.id,
                email: customer.email,
                name: customer.name,
                image: customer.image,
                tenantId: tenant.id,
                tenantSlug: tenant.slug,
                type: 'customer'
            },
            secret: process.env.NEXTAUTH_SECRET || "your-secret-key-change-in-production"
        });

        // Create session in database
        const session = await prisma.customerSession.create({
            data: {
                sessionToken,
                customerId: customer.id,
                expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
            }
        });

        // Set session cookie
        const cookieStore = await cookies();
        cookieStore.set("next-auth.session-token", sessionToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            expires: session.expires,
            path: "/"
        });

        // Redirect to callback URL
        return NextResponse.redirect(new URL(callbackUrl, request.url));
    } catch (error: any) {
        console.error("Magic link verification error:", error);
        return NextResponse.redirect(
            new URL("/login?error=Verification failed", request.url)
        );
    }
}
