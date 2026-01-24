import { NextRequest, NextResponse } from "next/server";

// Provide public configuration to client
export async function GET(request: NextRequest) {
    const clientId = process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

    if (!clientId) {
        console.error("❌ [Config API] GOOGLE_CLIENT_ID is missing from environment variables!");
    } else {
        console.log("✅ [Config API] GOOGLE_CLIENT_ID found and being sent to client.");
    }

    return NextResponse.json({
        googleClientId: clientId,
    });
}

