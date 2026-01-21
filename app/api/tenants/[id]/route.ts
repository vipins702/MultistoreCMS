import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
    request: NextRequest,
    props: { params: Promise<{ id: string }> }
) {
    try {
        const params = await props.params;
        const { id } = params;

        const tenant = await prisma.tenant.findUnique({
            where: { id },
            include: {
                paymentMethods: true,
                shippingConfig: true,
                shippingZones: true,
                taxRates: true
            }
        });

        if (!tenant) {
            return NextResponse.json(
                { error: "Tenant not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({ success: true, tenant });
    } catch (error: any) {
        console.error("Error fetching tenant:", error);
        return NextResponse.json(
            { error: error.message || "Failed to fetch tenant" },
            { status: 500 }
        );
    }
}

export async function PATCH(
    request: NextRequest,
    props: { params: Promise<{ id: string }> }
) {
    try {
        const params = await props.params;
        const { id } = params;
        const body = await request.json();

        // White-list fields to update
        const {
            name, phone, email, currency, timezone, primaryColor,
            addressLine1, city, state, taxIncluded, domain,
            // New Normalized Settings
            paymentMethods,
            shippingConfig,
            shippingZones,
            taxRates
        } = body;

        const updatedTenant = await prisma.tenant.update({
            where: { id },
            data: {
                ...(name && { name }),
                ...(phone && { phone }),
                ...(email && { email }),
                ...(currency && { currency }),
                ...(timezone && { timezone }),
                ...(primaryColor && { primaryColor }),
                ...(addressLine1 && { addressLine1 }),
                ...(city && { city }),
                ...(state && { state }),
                ...(taxIncluded !== undefined && { taxIncluded }),
                ...(domain !== undefined && { domain: domain || null }),

                // Handle Payment Methods (Upsert logic)
                ...(paymentMethods && {
                    paymentMethods: {
                        upsert: paymentMethods.map((pm: any) => ({
                            where: { tenantId_provider: { tenantId: id, provider: pm.provider } },
                            update: { isEnabled: pm.isEnabled, apiKey: pm.apiKey, publicKey: pm.publicKey, config: pm.config },
                            create: { provider: pm.provider, isEnabled: pm.isEnabled, apiKey: pm.apiKey, publicKey: pm.publicKey, config: pm.config }
                        }))
                    }
                }),

                // Handle Shipping Config
                ...(shippingConfig && {
                    shippingConfig: {
                        upsert: {
                            update: { freeThreshold: parseFloat(shippingConfig.freeThreshold), baseRate: parseFloat(shippingConfig.baseRate) },
                            create: { freeThreshold: parseFloat(shippingConfig.freeThreshold), baseRate: parseFloat(shippingConfig.baseRate) }
                        }
                    }
                }),

                // Handle Shipping Zones (Replace all for simplicity in demo)
                ...(shippingZones && {
                    shippingZones: {
                        deleteMany: {},
                        create: shippingZones.map((sz: any) => ({
                            name: sz.name,
                            countries: sz.countries,
                            status: sz.status || 'active'
                        }))
                    }
                }),

                // Handle Tax Rates (Replace all for simplicity in demo)
                ...(taxRates && {
                    taxRates: {
                        deleteMany: {},
                        create: taxRates.map((tr: any) => ({
                            country: tr.country,
                            taxType: tr.taxType,
                            rate: parseFloat(tr.rate),
                            isActive: tr.isActive !== undefined ? tr.isActive : true
                        }))
                    }
                }),

                updatedAt: new Date(),
            },
            include: {
                paymentMethods: true,
                shippingConfig: true,
                shippingZones: true,
                taxRates: true
            }
        });

        return NextResponse.json({
            success: true,
            tenant: updatedTenant,
            message: "Tenant updated successfully"
        });
    } catch (error: any) {
        console.error("Error updating tenant:", error);
        return NextResponse.json(
            { error: error.message || "Failed to update tenant" },
            { status: 500 }
        );
    }
}
