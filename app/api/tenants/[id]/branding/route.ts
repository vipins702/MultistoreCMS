import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { recordLog } from "@/lib/logger";

export async function PATCH(
    request: NextRequest,
    props: { params: Promise<{ id: string }> }
) {
    try {
        const params = await props.params;
        const { id } = params;
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { adminTheme, adminPrimaryColor, adminFont, adminLogo } = body;

        // Perform Ramping Update
        const tenant = await prisma.tenant.update({
            where: { id: id },
            data: {
                adminTheme,
                adminPrimaryColor,
                adminFont,
                adminLogo
            } as any
        });

        // Record the branding switch in audit logs
        await recordLog({
            tenantId: tenant.id,
            userId: session.user?.id,
            action: "UPDATE",
            entityType: "TenantBranding",
            entityId: tenant.id,
            content: `Updated CMS Whitelabeling branding for store: ${tenant.name}`,
            metadata: {
                theme: adminTheme,
                primary: adminPrimaryColor,
                font: adminFont
            }
        });

        return NextResponse.json({
            success: true,
            message: "Branding updated successfully",
            tenant
        });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
