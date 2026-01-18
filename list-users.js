const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function listUsers() {
    const users = await prisma.user.findMany({
        select: {
            id: true,
            email: true,
            name: true,
            role: true
        }
    });

    console.log('📧 All Users:\n');
    users.forEach(user => {
        console.log(`  Email: ${user.email}`);
        console.log(`  Name: ${user.name || 'No name'}`);
        console.log(`  Role: ${user.role}`);
        console.log(`  ---`);
    });

    if (users.length === 0) {
        console.log('  No users found!');
    }
}

listUsers()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
