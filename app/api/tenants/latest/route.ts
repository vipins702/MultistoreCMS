import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
    try {
        const tenant = await prisma.tenant.findFirst({
            orderBy: { createdAt: "desc" },
            include: { categories: true },
        });

        if (!tenant) {
            return NextResponse.json(
                { error: "No tenant found" },
                { status: 404 }
            );
        }

        return NextResponse.json({ tenant });
    } catch (error) {
        console.error("Error fetching latest tenant:", error);
        return NextResponse.json(
            { error: "Failed to fetch tenant" },
            { status: 500 }
        );
    }
}
