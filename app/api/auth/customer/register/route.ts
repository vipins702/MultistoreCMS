import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";

export async function POST(request: NextRequest) {
    try {
        const { email, password, name, tenantSlug } = await request.json();

        if (!email || !password || !tenantSlug) {
            return NextResponse.json(
                { success: false, error: "Missing required fields" },
                { status: 400 }
            );
        }

        // Validate password length
        if (password.length < 6) {
            return NextResponse.json(
                { success: false, error: "Password must be at least 6 characters" },
                { status: 400 }
            );
        }

        // Find tenant
        const tenant = await prisma.tenant.findUnique({
            where: { slug: tenantSlug }
        });

        if (!tenant) {
            return NextResponse.json(
                { success: false, error: "Store not found" },
                { status: 404 }
            );
        }

        // Check if customer already exists
        const existingCustomer = await prisma.customer.findUnique({
            where: {
                tenantId_email: {
                    tenantId: tenant.id,
                    email: email.toLowerCase()
                }
            }
        }) as any;

        if (existingCustomer) {
            // If customer exists but has no password (OAuth user), allow setting password
            if (!existingCustomer.password) {
                const hashedPassword = await bcrypt.hash(password, 10);
                await (prisma.customer.update as any)({
                    where: { id: existingCustomer.id },
                    data: {
                        password: hashedPassword,
                        name: name || existingCustomer.name
                    }
                });
                return NextResponse.json({ success: true, message: "Password set successfully" });
            }
            return NextResponse.json(
                { success: false, error: "An account with this email already exists" },
                { status: 409 }
            );
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create new customer - use dynamic data object to handle optional password field
        const createData: any = {
            tenantId: tenant.id,
            email: email.toLowerCase(),
            name: name || email.split("@")[0],
            status: "active"
        };

        // Add password if the schema supports it
        createData.password = hashedPassword;

        const customer = await prisma.customer.create({
            data: createData
        });

        return NextResponse.json({
            success: true,
            message: "Account created successfully",
            customerId: customer.id
        });
    } catch (error: any) {
        console.error("Customer registration error:", error);
        return NextResponse.json(
            { success: false, error: error.message || "Registration failed" },
            { status: 500 }
        );
    }
}
