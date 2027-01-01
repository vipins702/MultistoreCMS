import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCheckoutOptions } from "@/lib/checkout-options";

export const dynamic = "force-dynamic";

// Public: tells the storefront checkout which payment options to show.
export async function GET(_request: NextRequest, props: { params: Promise<{ slug: string }> }) {
    const { slug } = await props.params;
    const tenant = await prisma.tenant.findUnique({ where: { slug }, select: { id: true, isActive: true } });
    if (!tenant || !tenant.isActive) {
        return NextResponse.json({ error: "Store not found" }, { status: 404 });
    }
    const options = await getCheckoutOptions(tenant.id);
    return NextResponse.json(options);
}
