import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { decode } from "next-auth/jwt";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const tenantSlug = searchParams.get("tenantSlug");

        if (!tenantSlug) {
            return NextResponse.json({ success: false, error: "Tenant slug required" });
        }

        const cookieStore = await cookies();
        const sessionToken = cookieStore.get("customer-session-token")?.value;

        if (!sessionToken) {
            return NextResponse.json({ success: false, customer: null });
        }

        // Decode the JWT token
        const decoded = await decode({
            token: sessionToken,
            secret: process.env.NEXTAUTH_SECRET || "your-secret-key-change-in-production",
        });

        if (!decoded?.id || !decoded?.tenantSlug) {
            return NextResponse.json({ success: false, customer: null });
        }

        // Verify tenant matches
        if (decoded.tenantSlug !== tenantSlug) {
            return NextResponse.json({ success: false, customer: null });
        }

        // Fetch fresh customer data
        const customer = await prisma.customer.findUnique({
            where: { id: decoded.id as string }
        });

        if (!customer) {
            return NextResponse.json({ success: false, customer: null });
        }

        return NextResponse.json({
            success: true,
            customer: {
                id: customer.id,
                email: customer.email,
                name: customer.name,
                phone: customer.phone,
                tenantId: customer.tenantId,
                tenantSlug: tenantSlug,
            }
        });
    } catch (error: any) {
        console.error("Session check error:", error);
        return NextResponse.json({ success: false, error: error.message });
    }
}
