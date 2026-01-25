const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const email = 'vipinvats@gmail.com';
    console.log(`Searching for user: ${email}`);

    // findFirst because email is only unique per tenantId
    const users = await prisma.user.findMany({
        where: { email },
        include: {
            tenant: true
        }
    });

    if (users.length > 0) {
        console.log(`Found ${users.length} user(s):`);
        console.log(JSON.stringify(users, null, 2));
    } else {
        console.log('User not found.');
    }
}

main().catch(console.error).finally(() => prisma.$disconnect());
