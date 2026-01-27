import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(request: NextRequest) {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== 'SUPER_ADMIN') {
        return NextResponse.json({ error: "Unauthorized. Super Admin required." }, { status: 401 });
    }

    const token = process.env.BLOB_READ_WRITE_TOKEN;
    const isPlaceholder = token === "your_token_from_vercel_here";
    const hasToken = !!token && !isPlaceholder;

    return NextResponse.json({
        hasToken,
        isPlaceholder,
        tokenPrefix: token ? token.substring(0, 10) + "..." : "none",
        envKeys: Object.keys(process.env).filter(key => key.includes("BLOB") || key.includes("NEXTAUTH"))
    });
}
