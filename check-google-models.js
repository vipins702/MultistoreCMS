const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function showModels() {
    try {
        const models = await prisma.lLMModel.findMany({
            where: { provider: 'google' }
        });
        console.log("Existing Google Models:");
        console.table(models);
    } catch (e) {
        console.error("Error:", e);
    } finally {
        await prisma.$disconnect();
    }
}

showModels();
