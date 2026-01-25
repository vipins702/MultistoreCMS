const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log('Available models on prisma object:');
    const properties = Object.keys(prisma).filter(k => !k.startsWith('_') && typeof prisma[k] === 'object');
    console.log(JSON.stringify(properties, null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());
