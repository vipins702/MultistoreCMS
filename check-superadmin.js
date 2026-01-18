const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkSuperadmin() {
    console.log('🔍 Checking for SUPERADMIN users...\n');

    const superadmins = await prisma.user.findMany({
        where: {
            role: 'SUPERADMIN'
        },
        select: {
            id: true,
            email: true,
            name: true,
            role: true,
            tenantId: true
        }
    });

    if (superadmins.length === 0) {
        console.log('❌ No SUPERADMIN users found!');
        console.log('\nTo create a superadmin, run: node setup-superadmin.js\n');
    } else {
        console.log('✅ Found SUPERADMIN users:\n');
        superadmins.forEach(user => {
            console.log(`  📧 ${user.email}`);
            console.log(`  👤 ${user.name || 'No name'}`);
            console.log(`  🔑 Role: ${user.role}`);
            console.log(`  🏢 Tenant: ${user.tenantId || 'No tenant'}`);
            console.log('  ---');
        });
    }

    console.log('\nAll users:');
    const allUsers = await prisma.user.findMany({
        select: {
            email: true,
            role: true
        }
    });

    allUsers.forEach(user => {
        console.log(`  ${user.email} - ${user.role}`);
    });
}

checkSuperadmin()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
