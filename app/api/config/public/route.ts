import { NextRequest, NextResponse } from "next/server";

// Provide public configuration to client
export async function GET(request: NextRequest) {
    return NextResponse.json({
        googleClientId: process.env.GOOGLE_CLIENT_ID || "",
        // Add other public config here
    });
}
