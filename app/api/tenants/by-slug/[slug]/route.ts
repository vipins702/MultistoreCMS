import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
    request: NextRequest,
    props: { params: Promise<{ slug: string }> }
) {
    try {
        const params = await props.params;
        const { slug } = params;

        if (!slug) {
            return NextResponse.json(
                { error: "Slug is required" },
                { status: 400 }
            );
        }

        const tenant = await prisma.tenant.findUnique({
            where: { slug },
            include: {
                // Include the theme slug so the catalog page can style itself.
                themes: { include: { theme: { select: { slug: true, name: true } } } },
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
        console.error("Error fetching tenant by slug:", error);
        return NextResponse.json(
            { error: error.message || "Failed to fetch tenant" },
            { status: 500 }
        );
    }
}
