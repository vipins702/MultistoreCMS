import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(request: NextRequest) {
    try {
        const { formId, pageId, tenantId, data, metadata } = await request.json();

        if (!formId || !tenantId || !data) {
            return NextResponse.json(
                { success: false, error: "Missing required fields" },
                { status: 400 }
            );
        }

        // Verify tenant exists
        const tenant = await prisma.tenant.findUnique({
            where: { id: tenantId }
        });

        if (!tenant) {
            return NextResponse.json(
                { success: false, error: "Invalid tenant" },
                { status: 404 }
            );
        }

        // Create form submission
        const submission = await prisma.formSubmission.create({
            data: {
                tenantId,
                formId,
                pageId: pageId || null,
                data: data,
                metadata: metadata || {
                    userAgent: request.headers.get('user-agent'),
                    ip: request.headers.get('x-forwarded-for') || 'unknown',
                    referer: request.headers.get('referer'),
                    submittedAt: new Date().toISOString()
                }
            }
        });

        return NextResponse.json({
            success: true,
            submissionId: submission.id,
            message: "Form submitted successfully"
        });
    } catch (error: any) {
        console.error("Form submission error:", error);
        return NextResponse.json(
            { success: false, error: error.message || "Submission failed" },
            { status: 500 }
        );
    }
}

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const tenantId = searchParams.get("tenantId");
        const formId = searchParams.get("formId");

        if (!tenantId) {
            return NextResponse.json(
                { success: false, error: "Tenant ID required" },
                { status: 400 }
            );
        }

        const submissions = await prisma.formSubmission.findMany({
            where: {
                tenantId,
                ...(formId ? { formId } : {})
            },
            orderBy: { createdAt: 'desc' },
            take: 100
        });

        return NextResponse.json({
            success: true,
            submissions,
            total: submissions.length
        });
    } catch (error: any) {
        console.error("Error fetching submissions:", error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}
