import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// GET - Fetch all LLM models (with optional filtering)
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const provider = searchParams.get("provider");
        const category = searchParams.get("category");
        const activeOnly = searchParams.get("activeOnly") === "true";

        const models = await prisma.lLMModel.findMany({
            where: {
                ...(provider && { provider }),
                ...(category && { category }),
                ...(activeOnly && { isActive: true }),
            },
            orderBy: [
                { provider: "asc" },
                { category: "asc" },
                { displayName: "asc" },
            ],
        });

        return NextResponse.json({ models });
    } catch (error: any) {
        console.error("Error fetching LLM models:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// POST - Create a new LLM model (Superadmin only)
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user?.role !== "SUPER_ADMIN") {
            return NextResponse.json({ error: "Unauthorized - Superadmin access required" }, { status: 403 });
        }

        const body = await request.json();
        const {
            provider,
            modelId,
            displayName,
            category,
            contextWindow,
            maxOutput,
            costPer1kInput,
            costPer1kOutput,
            features,
            metadata,
            isActive,
            isDefault
        } = body;

        if (!provider || !modelId || !displayName || !category) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        // If setting as default, unset other defaults in the same category
        if (isDefault) {
            await prisma.lLMModel.updateMany({
                where: { category, isDefault: true },
                data: { isDefault: false },
            });
        }

        const model = await prisma.lLMModel.create({
            data: {
                provider,
                modelId,
                displayName,
                category,
                contextWindow,
                maxOutput,
                costPer1kInput,
                costPer1kOutput,
                features: features ? JSON.stringify(features) : null,
                metadata: metadata ? JSON.stringify(metadata) : null,
                isActive: isActive !== undefined ? isActive : true,
                isDefault: isDefault || false,
            },
        });

        return NextResponse.json({ model, message: "Model created successfully" });
    } catch (error: any) {
        console.error("Error creating LLM model:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// PATCH - Update an existing model (Superadmin only)
export async function PATCH(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user?.role !== "SUPER_ADMIN") {
            return NextResponse.json({ error: "Unauthorized - Superadmin access required" }, { status: 403 });
        }

        const body = await request.json();
        const { id, ...updates } = body;

        if (!id) {
            return NextResponse.json({ error: "Model ID required" }, { status: 400 });
        }

        // If setting as default, unset other defaults in the same category
        if (updates.isDefault) {
            const existingModel = await prisma.lLMModel.findUnique({ where: { id } });
            if (existingModel) {
                await prisma.lLMModel.updateMany({
                    where: { category: existingModel.category, isDefault: true },
                    data: { isDefault: false },
                });
            }
        }

        // Handle JSON fields
        if (updates.features && typeof updates.features !== 'string') {
            updates.features = JSON.stringify(updates.features);
        }
        if (updates.metadata && typeof updates.metadata !== 'string') {
            updates.metadata = JSON.stringify(updates.metadata);
        }

        const model = await prisma.lLMModel.update({
            where: { id },
            data: updates,
        });

        return NextResponse.json({ model, message: "Model updated successfully" });
    } catch (error: any) {
        console.error("Error updating LLM model:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// DELETE - Delete a model (Superadmin only)
export async function DELETE(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user?.role !== "SUPER_ADMIN") {
            return NextResponse.json({ error: "Unauthorized - Superadmin access required" }, { status: 403 });
        }

        const { searchParams } = new URL(request.url);
        const id = searchParams.get("id");

        if (!id) {
            return NextResponse.json({ error: "Model ID required" }, { status: 400 });
        }

        await prisma.lLMModel.delete({
            where: { id },
        });

        return NextResponse.json({ message: "Model deleted successfully" });
    } catch (error: any) {
        console.error("Error deleting LLM model:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
