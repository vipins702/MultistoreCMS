const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function makeUserSuperadmin() {
    const email = process.argv[2];

    if (!email) {
        console.log('❌ Please provide an email address');
        console.log('Usage: node make-superadmin.js user@example.com');
        process.exit(1);
    }

    try {
        // Find user
        const user = await prisma.user.findFirst({
            where: { email }
        });

        if (!user) {
            console.log(`❌ User with email ${email} not found`);
            process.exit(1);
        }

        // Update to SUPER_ADMIN
        const updated = await prisma.user.update({
            where: { id: user.id },
            data: { role: 'SUPER_ADMIN' }
        });

        console.log('✅ User updated successfully!');
        console.log(`   Email: ${updated.email}`);
        console.log(`   Role: ${updated.role}`);
        console.log('\n🎉 You can now access AI Configuration at /admin/platform/ai');
    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await prisma.$disconnect();
    }
}

makeUserSuperadmin();
