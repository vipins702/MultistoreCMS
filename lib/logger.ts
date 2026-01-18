import prisma from "./prisma";

export type AuditLogAction =
    | "CREATE"
    | "UPDATE"
    | "DELETE"
    | "LOGIN"
    | "LOGOUT"
    | "ACTIVATE_THEME"
    | "RESTORE_SNAPSHOT"
    | "GENERATE_AI"
    | "ORDER_PLACED"
    | "VISIT";

interface LogOptions {
    tenantId?: string;
    userId?: string;
    actorType?: "user" | "customer" | "system";
    actorEmail?: string;
    action: AuditLogAction | string;
    entityType: string;
    entityId?: string;
    content?: string;
    metadata?: any;
    ipAddress?: string;
    userAgent?: string;
}

export async function recordLog(options: LogOptions) {
    try {
        await prisma.auditLog.create({
            data: {
                tenantId: options.tenantId,
                userId: options.userId,
                actorType: options.actorType || "user",
                actorEmail: options.actorEmail,
                action: options.action,
                entityType: options.entityType,
                entityId: options.entityId,
                content: options.content,
                metadata: options.metadata ? JSON.stringify(options.metadata) : null,
                ipAddress: options.ipAddress,
                userAgent: options.userAgent,
            }
        });
    } catch (err) {
        console.error("Failed to record audit log:", err);
    }
}
