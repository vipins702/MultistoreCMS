import { NextRequest, NextResponse } from "next/server";

// Coupons feature - Coming Soon
// This endpoint is temporarily disabled until the coupon schema is added to Prisma

export async function GET(request: NextRequest) {
    return NextResponse.json({
        coupons: [],
        message: "Coupons feature coming soon"
    });
}

export async function POST(request: NextRequest) {
    return NextResponse.json(
        { error: "Coupons feature coming soon" },
        { status: 501 }
    );
}

export async function PATCH(request: NextRequest) {
    return NextResponse.json(
        { error: "Coupons feature coming soon" },
        { status: 501 }
    );
}
