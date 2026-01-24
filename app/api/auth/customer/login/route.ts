import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { encode } from "next-auth/jwt";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";

export async function POST(request: NextRequest) {
    try {
        const { email, password, tenantSlug } = await request.json();

        if (!email || !password || !tenantSlug) {
            return NextResponse.json(
                { success: false, error: "Missing required fields" },
                { status: 400 }
            );
        }

        // Find tenant
        const tenant = await prisma.tenant.findUnique({
            where: { slug: tenantSlug }
        });

        if (!tenant) {
            return NextResponse.json(
                { success: false, error: "Store not found" },
                { status: 404 }
            );
        }

        // Find customer
        const customer = await prisma.customer.findUnique({
            where: {
                tenantId_email: {
                    tenantId: tenant.id,
                    email: email.toLowerCase()
                }
            }
        }) as any;

        if (!customer) {
            return NextResponse.json(
                { success: false, error: "Invalid email or password" },
                { status: 401 }
            );
        }

        // Check password
        if (!customer.password) {
            return NextResponse.json(
                { success: false, error: "Please use Google sign-in or set a password" },
                { status: 401 }
            );
        }

        const passwordValid = await bcrypt.compare(password, customer.password);
        if (!passwordValid) {
            return NextResponse.json(
                { success: false, error: "Invalid email or password" },
                { status: 401 }
            );
        }

        // Check status
        if (customer.status !== 'active') {
            return NextResponse.json(
                { success: false, error: "Account is not active" },
                { status: 403 }
            );
        }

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

        // Set cookie
        const cookieStore = await cookies();
        cookieStore.set("customer-session-token", sessionToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
            path: "/"
        });

        return NextResponse.json({
            success: true,
            customer: {
                id: customer.id,
                email: customer.email,
                name: customer.name,
                phone: customer.phone,
            }
        });
    } catch (error: any) {
        console.error("Customer login error:", error);
        return NextResponse.json(
            { success: false, error: error.message || "Login failed" },
            { status: 500 }
        );
    }
}
