import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { put } from "@vercel/blob";
import prisma from "@/lib/prisma";
import crypto from "crypto";

// POST - Upload image to Vercel Blob and track in DB
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const formData = await request.formData();
        const file = formData.get("file") as File | null;
        const tenantId = formData.get("tenantId") as string || (session.user as any).tenantId;
        const folder = formData.get("folder") as string || "general"; // branding, hero, products, categories
        const entityType = formData.get("entityType") as string | null;
        const entityId = formData.get("entityId") as string | null;

        if (!file) {
            return NextResponse.json({ error: "No file provided" }, { status: 400 });
        }

        // 1. Get Tenant for slug (used in path)
        const tenant = await prisma.tenant.findUnique({
            where: { id: tenantId },
            select: { slug: true }
        });

        if (!tenant) {
            return NextResponse.json({ error: "Tenant not found" }, { status: 404 });
        }

        // 2. Validate Storage Limits
        const storage = await prisma.tenantStorage.findUnique({
            where: { tenantId }
        });

        if (storage && storage.usedBytes + BigInt(file.size) > storage.limitBytes) {
            return NextResponse.json({
                error: "Storage limit exceeded. Please upgrade your plan."
            }, { status: 403 });
        }

        // 3. Generate Path: vercel-blob-store/{tenant_id}/{folder}/{optional_entity_id}/{filename}
        const ext = file.name.split(".").pop() || "webp";
        const uniqueId = crypto.randomUUID();
        const fileName = `${uniqueId}.${ext}`;

        let pathname = `tenants/${tenant.slug}/${folder}/${fileName}`;
        if (entityId) {
            pathname = `tenants/${tenant.slug}/${folder}/${entityId}/${fileName}`;
        }

        // 4. Upload to Vercel Blob
        const blob = await put(pathname, file, {
            access: 'public',
            contentType: file.type,
        });

        // 5. Save to Media Table and Update Storage
        const media = await prisma.$transaction(async (tx) => {
            // Create media record
            const newMedia = await tx.media.create({
                data: {
                    tenantId,
                    fileName,
                    originalName: file.name,
                    mimeType: file.type,
                    size: file.size,
                    url: blob.url,
                    pathname: blob.pathname,
                    folder,
                    entityType,
                    entityId,
                }
            });

            // Update storage usage
            await tx.tenantStorage.upsert({
                where: { tenantId },
                update: {
                    usedBytes: { increment: BigInt(file.size) },
                    fileCount: { increment: 1 }
                },
                create: {
                    tenantId,
                    usedBytes: BigInt(file.size),
                    fileCount: 1,
                    limitBytes: 524288000 // 500MB Default
                }
            });

            return newMedia;
        });

        return NextResponse.json({
            success: true,
            url: media.url,
            mediaId: media.id,
            pathname: media.pathname
        });

    } catch (error: any) {
        console.error("Upload error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
