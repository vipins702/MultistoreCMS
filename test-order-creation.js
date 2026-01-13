// Test script to verify database and order creation
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testOrderCreation() {
    try {
        console.log("🔍 Testing database connection...");

        // Get latest tenant
        const tenant = await prisma.tenant.findFirst({
            orderBy: { createdAt: 'desc' }
        });

        if (!tenant) {
            console.error("❌ No tenant found in database");
            return;
        }

        console.log("✅ Found tenant:", tenant.name, "(ID:", tenant.id, ")");

        // Test user creation
        console.log("\n🔍 Testing user creation...");
        const testEmail = `test${Date.now()}@example.com`;

        const user = await prisma.user.create({
            data: {
                email: testEmail,
                name: "Test Customer",
                tenantId: tenant.id,
                role: "CUSTOMER",
                password: "",
            },
        });

        console.log("✅ User created:", user.email, "(ID:", user.id, ")");

        // Test address creation
        console.log("\n🔍 Testing address creation...");
        const address = await prisma.address.create({
            data: {
                userId: user.id,
                fullName: "Test Customer",
                phone: "1234567890",
                address1: "123 Test St",
                address2: null,
                city: "Test City",
                state: "Test State",
                zipCode: "12345",
                country: "India",
                isDefault: false,
            },
        });

        console.log("✅ Address created (ID:", address.id, ")");

        // Test order creation
        console.log("\n🔍 Testing order creation...");
        const order = await prisma.order.create({
            data: {
                orderNumber: `TEST-${Date.now()}`,
                tenantId: tenant.id,
                userId: user.id,
                status: "PENDING",
                total: 100.00,
                subtotal: 100.00,
                shippingAddressId: address.id,
                paymentMethod: "COD",
                paymentStatus: "PENDING",
            },
            include: {
                user: true,
                shippingAddress: true,
            },
        });

        console.log("✅ Order created:", order.orderNumber, "(ID:", order.id, ")");
        console.log("\n📦 Full order object:");
        console.log(JSON.stringify(order, null, 2));

        // Clean up test data
        console.log("\n🧹 Cleaning up test data...");
        await prisma.order.delete({ where: { id: order.id } });
        await prisma.address.delete({ where: { id: address.id } });
        await prisma.user.delete({ where: { id: user.id } });
        console.log("✅ Test data cleaned up");

        console.log("\n✅ All tests passed! Database is working correctly.");

    } catch (error) {
        console.error("\n❌ Test failed:", error);
        console.error("\nError details:", error.message);
        if (error.code) {
            console.error("Error code:", error.code);
        }
    } finally {
        await prisma.$disconnect();
    }
}

testOrderCreation();
