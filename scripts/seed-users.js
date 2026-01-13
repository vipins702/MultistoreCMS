const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Starting seed...');

    try {
        // Get the first tenant (or create one if none exists)
        let tenant = await prisma.tenant.findFirst({
            orderBy: { createdAt: 'desc' }
        });

        if (!tenant) {
            console.log('📦 No tenant found. Creating default tenant...');
            tenant = await prisma.tenant.create({
                data: {
                    name: 'Demo Store',
                    slug: 'demo-store',
                    primaryColor: '#6366f1',
                    businessType: 'retail',
                    country: 'United States',
                    currency: 'USD',
                    language: 'en',
                    timezone: 'UTC',
                    email: 'store@example.com',
                    isActive: true,
                    plan: 'pro'
                }
            });
            console.log('✅ Tenant created:', tenant.name);
        } else {
            console.log('✅ Found existing tenant:', tenant.name);
        }

        // Hash the password
        const password = 'password123';
        const hashedPassword = await bcrypt.hash(password, 10);
        console.log('🔐 Password hashed');

        // Create Super Admin (no tenantId - platform admin)
        const superAdminEmail = 'superadmin@metastore.com';

        // Check if super admin exists
        const existingSuperAdmin = await prisma.user.findFirst({
            where: { email: superAdminEmail }
        });

        if (existingSuperAdmin) {
            console.log('⚠️  Super Admin already exists:', superAdminEmail);
        } else {
            // For super admin, we need to handle tenantId specially since it's required
            // We'll use the tenant but mark role as SUPER_ADMIN
            await prisma.user.create({
                data: {
                    email: superAdminEmail,
                    password: hashedPassword,
                    name: 'Super Admin',
                    role: 'SUPER_ADMIN',
                    status: 'active',
                    emailVerified: true,
                    tenantId: tenant.id // Required by schema, but super admin has platform access
                }
            });
            console.log('✅ Super Admin created:', superAdminEmail);
            console.log('   Password:', password);
        }

        // Create Tenant Admin
        const tenantAdminEmail = 'admin@example.com';

        // Check if tenant admin exists
        const existingTenantAdmin = await prisma.user.findFirst({
            where: {
                email: tenantAdminEmail,
                tenantId: tenant.id
            }
        });

        if (existingTenantAdmin) {
            console.log('⚠️  Tenant Admin already exists:', tenantAdminEmail);
        } else {
            await prisma.user.create({
                data: {
                    email: tenantAdminEmail,
                    password: hashedPassword,
                    name: 'Admin User',
                    role: 'TENANT_ADMIN',
                    status: 'active',
                    emailVerified: true,
                    tenantId: tenant.id
                }
            });
            console.log('✅ Tenant Admin created:', tenantAdminEmail);
            console.log('   Password:', password);
        }

        // Create a test customer
        const customerEmail = 'customer@example.com';

        const existingCustomer = await prisma.user.findFirst({
            where: {
                email: customerEmail,
                tenantId: tenant.id
            }
        });

        if (existingCustomer) {
            console.log('⚠️  Customer already exists:', customerEmail);
        } else {
            await prisma.user.create({
                data: {
                    email: customerEmail,
                    password: hashedPassword,
                    name: 'Test Customer',
                    role: 'CUSTOMER',
                    status: 'active',
                    emailVerified: true,
                    tenantId: tenant.id
                }
            });
            console.log('✅ Customer created:', customerEmail);
            console.log('   Password:', password);
        }

        console.log('\n🎉 Seed completed successfully!\n');
        console.log('📋 Created Users:\n');
        console.log('1. Super Admin:');
        console.log('   Email: superadmin@metastore.com');
        console.log('   Password: password123');
        console.log('   Access: Platform-wide (all tenants)\n');

        console.log('2. Tenant Admin:');
        console.log('   Email: admin@example.com');
        console.log('   Password: password123');
        console.log('   Access: ' + tenant.name + ' only\n');

        console.log('3. Customer:');
        console.log('   Email: customer@example.com');
        console.log('   Password: password123');
        console.log('   Access: Storefront only\n');

    } catch (error) {
        console.error('❌ Error during seed:', error);
        throw error;
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
