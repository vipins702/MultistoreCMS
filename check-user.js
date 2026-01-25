const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const email = 'vipinvats@gmail.com';
    console.log(`Searching for user: ${email}`);

    const user = await prisma.user.findUnique({
        where: { email },
        include: {
            tenant: true
        }
    });

    if (user) {
        console.log('User found:');
        console.log(JSON.stringify(user, null, 2));
    } else {
        console.log('User not found.');

        // Let's see all users to list existing ones
        const allUsers = await prisma.user.findMany({
            take: 5,
            select: { email: true, role: true }
        });
        console.log('Sample users in DB:', allUsers);
    }
}

main().catch(console.error).finally(() => prisma.$disconnect());
