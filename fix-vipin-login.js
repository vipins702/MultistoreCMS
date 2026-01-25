const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
    const email = 'vipinvats@gmail.com';
    const password = 'Lumina@2024';
    const hashedPassword = await bcrypt.hash(password, 10);

    console.log(`Setting password for: ${email}`);

    // Using findFirst to get the user in whatever tenant they are in
    const user = await prisma.user.findFirst({
        where: { email }
    });

    if (user) {
        await prisma.user.update({
            where: {
                tenantId_email: {
                    tenantId: user.tenantId,
                    email: user.email
                }
            },
            data: {
                password: hashedPassword,
                role: 'TENANT_ADMIN' // Ensure they are TENANT_ADMIN
            }
        });
        console.log('User updated successfully with password.');
    } else {
        console.log('User not found. Cannot update password.');

        // Let's create the user if they don't exist
        const defaultTenant = await prisma.tenant.findFirst();
        if (defaultTenant) {
            await prisma.user.create({
                data: {
                    email,
                    password: hashedPassword,
                    name: 'Vipin Vats',
                    tenantId: defaultTenant.id,
                    role: 'TENANT_ADMIN',
                    status: 'active'
                }
            });
            console.log('User created in default tenant.');
        }
    }
}

main().catch(console.error).finally(() => prisma.$disconnect());
