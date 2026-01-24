import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST(request: NextRequest) {
    try {
        const cookieStore = await cookies();

        // Remove the customer session cookie
        cookieStore.delete("customer-session-token");

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error("Customer logout error:", error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}
