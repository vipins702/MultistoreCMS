const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const tenantId = "6740978c-bd24-408c-adf9-b5234ae1cdfc"; // Anna Beauty Parlour
    console.log(`Testing update for tenant ${tenantId}...`);

    try {
        const tenant = await prisma.tenant.update({
            where: { id: tenantId },
            data: {
                adminTheme: "dark",
                adminPrimaryColor: "#ff0000",
                adminFont: "Outfit",
                adminLogo: "🔥"
            }
        });
        console.log("Update successful:", tenant);
    } catch (e) {
        console.error("Update failed:", e);
    }
}

main()
    .finally(async () => {
        await prisma.$disconnect();
    });
