const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testCustomerUpsert() {
    const tenantId = "6740978c-bd24-408c-adf9-b5234ae1cdfc"; // Anna Beauty
    const email = "test-upsert@example.com";

    console.log("--- Test 1: Create New Customer ---");
    const c1 = await prisma.customer.upsert({
        where: { tenantId_email: { tenantId, email } },
        update: { name: "Test User Updated" },
        create: { tenantId, email, name: "Test User Initial", phone: "1234567890" }
    });
    console.log("C1:", c1.name, c1.id);

    console.log("\n--- Test 2: Upsert Same Customer ---");
    const c2 = await prisma.customer.upsert({
        where: { tenantId_email: { tenantId, email } },
        update: { name: "Test User Updated Again" },
        create: { tenantId, email, name: "Should not be used", phone: "000" }
    });
    console.log("C2:", c2.name, c2.id);

    if (c1.id === c2.id) {
        console.log("\n✅ SUCCESS: Same Customer ID maintained!");
    } else {
        console.log("\n❌ FAILURE: Different Customer IDs created!");
    }

    // Cleanup
    await prisma.customer.delete({ where: { id: c1.id } });
    await prisma.$disconnect();
}

testCustomerUpsert().catch(console.error);
