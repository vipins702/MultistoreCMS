import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";

// Update a user (Super Admin only)
export async function PATCH(
    req: NextRequest,
    props: { params: Promise<{ id: string }> }
) {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any).role !== "SUPER_ADMIN") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const params = await props.params;
        const { id } = params;
        const body = await req.json();
        const { email, password, name, status, role } = body;

        const updateData: any = {};
        if (email) updateData.email = email;
        if (name) updateData.name = name;
        if (status) updateData.status = status;
        if (role) updateData.role = role;
        if (password) {
            updateData.password = await bcrypt.hash(password, 10);
        }

        const user = await prisma.user.update({
            where: { id },
            data: updateData
        });

        // Remove password from response
        const { password: _, ...userWithoutPassword } = user;

        return NextResponse.json({ user: userWithoutPassword });
    } catch (error: any) {
        console.error("Error updating platform user:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// Delete a user (Super Admin only)
export async function DELETE(
    req: NextRequest,
    props: { params: Promise<{ id: string }> }
) {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any).role !== "SUPER_ADMIN") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const params = await props.params;
        const { id } = params;

        // Prevent deleting the current user
        if (id === (session.user as any).id) {
            return NextResponse.json({ error: "Cannot delete yourself" }, { status: 400 });
        }

        await prisma.user.delete({
            where: { id }
        });

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error("Error deleting platform user:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
