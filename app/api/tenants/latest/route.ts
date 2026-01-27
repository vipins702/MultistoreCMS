import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
    try {
        // Try to get tenant from session first
        const session = await getServerSession(authOptions);
        const userTenantId = (session?.user as any)?.tenantId;

        if (userTenantId) {
            const tenant = await prisma.tenant.findUnique({
                where: { id: userTenantId },
                include: { categories: true },
            });
            if (tenant) {
                return NextResponse.json({ tenant });
            }
        }

        // Fallback to globally latest tenant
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
