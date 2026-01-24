const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function main() {
    const email = 'vipinvats@gmail.com'
    console.log(`🔍 Checking user: ${email}`)

    try {
        const user = await prisma.user.findFirst({
            where: { email },
            include: {
                tenant: true,
                accounts: true
            }
        })

        if (user) {
            console.log('✅ User found:')
            console.log(JSON.stringify(user, (key, value) =>
                typeof value === 'bigint' ? value.toString() : value, 2))
        } else {
            console.log('❌ User not found in "users" table.')
        }

        // Also check if they exist as a customer by mistake
        const customer = await prisma.customer.findFirst({
            where: { email },
            include: { tenant: true }
        })

        if (customer) {
            console.log('⚠️ Found as Customer (Storefront User):')
            console.log(JSON.stringify(customer, null, 2))
        }
    } catch (error) {
        console.error('Prisma Error:', error)
    }
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect())
