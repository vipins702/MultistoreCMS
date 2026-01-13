import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const slug = searchParams.get("slug");

        if (!slug) {
            return NextResponse.json(
                { error: "Slug is required" },
                { status: 400 }
            );
        }

        const tenant = await prisma.tenant.findUnique({
            where: { slug },
            include: {
                themes: true,
            },
        });

        if (!tenant) {
            return NextResponse.json(
                { error: "Tenant not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({ tenant });
    } catch (error: any) {
        console.error("Error fetching tenant:", error);
        return NextResponse.json(
            { error: error.message || "Failed to fetch tenant" },
            { status: 500 }
        );
    }
}
