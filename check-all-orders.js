const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkOrders() {
    try {
        console.log('🔍 Checking all orders and customers...\n');

        // Get all tenants
        const tenants = await prisma.tenant.findMany();
        console.log('📊 Tenants in database:');
        tenants.forEach(t => {
            console.log(`  - ${t.name} (slug: ${t.slug}, id: ${t.id})`);
        });

        console.log('\n📦 Orders by Tenant:');
        console.log('===================');

        for (const tenant of tenants) {
            const orders = await prisma.order.findMany({
                where: { tenantId: tenant.id },
                include: {
                    customer: true,
                    items: true
                }
            });

            console.log(`\n${tenant.name} (${tenant.slug}):`);
            if (orders.length === 0) {
                console.log('  ❌ No orders');
            } else {
                orders.forEach(order => {
                    console.log(`  ✅ Order ${order.orderNumber}`);
                    console.log(`     Customer: ${order.customer?.name} (${order.customer?.email})`);
                    console.log(`     Items: ${order.items.length}`);
                    console.log(`     Total: ₹${order.total}`);
                    console.log(`     Created: ${order.createdAt.toLocaleString()}`);
                });
            }
        }

        console.log('\n👥 Customers by Tenant:');
        console.log('======================');

        for (const tenant of tenants) {
            const customers = await prisma.customer.findMany({
                where: { tenantId: tenant.id }
            });

            console.log(`\n${tenant.name} (${tenant.slug}):`);
            if (customers.length === 0) {
                console.log('  ❌ No customers');
            } else {
                customers.forEach(customer => {
                    console.log(`  ✅ ${customer.name} (${customer.email})`);
                });
            }
        }

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await prisma.$disconnect();
    }
}

checkOrders();
