import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { encode } from "next-auth/jwt";
import prisma from "@/lib/prisma";

// Handle Google OAuth callback for customers
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const code = searchParams.get("code");
        const state = searchParams.get("state");

        if (!code) {
            return NextResponse.redirect(new URL("/store?error=No authorization code", request.url));
        }

        // Parse state (contains tenantSlug, callbackUrl, and original redirectUri)
        let tenantSlug = "";
        let callbackUrl = "/store";
        let stateRedirectUri = "";

        if (state) {
            try {
                const stateData = JSON.parse(Buffer.from(state, "base64").toString());
                tenantSlug = stateData.tenantSlug || "";
                callbackUrl = stateData.callbackUrl || `/store/${tenantSlug}`;
                stateRedirectUri = stateData.redirectUri || "";
            } catch {
                // State parsing failed
            }
        }

        if (!tenantSlug) {
            return NextResponse.redirect(new URL("/store?error=Missing store information", request.url));
        }

        // Determine which redirect URI to use for the exchange (must match the original request)
        const finalRedirectUri = stateRedirectUri || `${process.env.NEXTAUTH_URL}/api/auth/customer/google/callback`;

        // Exchange code for tokens
        const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({
                code,
                client_id: process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "",
                client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
                redirect_uri: finalRedirectUri,
                grant_type: "authorization_code",
            }),
        });



        const tokens = await tokenResponse.json();

        if (!tokens.access_token) {
            return NextResponse.redirect(
                new URL(`/store/${tenantSlug}/login?error=Google authentication failed`, request.url)
            );
        }

        // Get user info from Google
        const userInfoResponse = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
            headers: { Authorization: `Bearer ${tokens.access_token}` },
        });

        const googleUser = await userInfoResponse.json();

        if (!googleUser.email) {
            return NextResponse.redirect(
                new URL(`/store/${tenantSlug}/login?error=Could not get email from Google`, request.url)
            );
        }

        // Find tenant
        const tenant = await prisma.tenant.findUnique({
            where: { slug: tenantSlug }
        });

        if (!tenant) {
            return NextResponse.redirect(
                new URL(`/store/${tenantSlug}/login?error=Store not found`, request.url)
            );
        }

        // Create or update customer
        const customer = await prisma.customer.upsert({
            where: {
                tenantId_email: {
                    tenantId: tenant.id,
                    email: googleUser.email.toLowerCase(),
                }
            },
            update: {
                name: googleUser.name || undefined,
            },
            create: {
                tenantId: tenant.id,
                email: googleUser.email.toLowerCase(),
                name: googleUser.name || "Customer",
                status: "active",
            },
        });

        // Create session token
        const sessionToken = await encode({
            token: {
                id: customer.id,
                email: customer.email,
                name: customer.name,
                tenantId: tenant.id,
                tenantSlug: tenant.slug,
                type: 'customer',
                role: 'CUSTOMER',
                tenant: {
                    id: tenant.id,
                    name: tenant.name,
                    slug: tenant.slug
                }
            } as any,
            secret: process.env.NEXTAUTH_SECRET || "your-secret-key-change-in-production"
        });

        // Set customer session cookie
        const cookieStore = await cookies();
        cookieStore.set("customer-session-token", sessionToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
            path: "/"
        });

        // Redirect to callback URL
        return NextResponse.redirect(new URL(callbackUrl, request.url));
    } catch (error: any) {
        console.error("Google OAuth callback error:", error);
        return NextResponse.redirect(
            new URL("/store?error=Authentication failed", request.url)
        );
    }
}
