import { NextRequest, NextResponse } from "next/server";
import { sendCustomerMagicLink } from "@/lib/customer-auth";

export async function POST(request: NextRequest) {
    try {
        const { email, tenantSlug, callbackUrl } = await request.json();

        if (!email || !tenantSlug) {
            return NextResponse.json(
                { success: false, error: "Missing required fields" },
                { status: 400 }
            );
        }

        const result = await sendCustomerMagicLink(
            email.toLowerCase(),
            tenantSlug,
            callbackUrl || `/store/${tenantSlug}`
        );

        return NextResponse.json(result);
    } catch (error: any) {
        console.error("Magic link error:", error);
        return NextResponse.json(
            { success: false, error: error.message || "Failed to send magic link" },
            { status: 500 }
        );
    }
}
