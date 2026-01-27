const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const templates = await prisma.pageTemplate.findMany();
    console.log('--- ALL TEMPLATES ---');
    console.log(JSON.stringify(templates, null, 2));
    console.log('---------------------');
}

main().catch(console.error).finally(() => prisma.$disconnect());
