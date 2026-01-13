const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function diagnose() {
    console.log('🔍 DIAGNOSING LOGIN ISSUES...\n');

    try {
        // Check 1: Environment Variables
        console.log('1️⃣ Checking Environment Variables:');
        console.log('   NEXTAUTH_URL:', process.env.NEXTAUTH_URL || '❌ MISSING');
        console.log('   NEXTAUTH_SECRET:', process.env.NEXTAUTH_SECRET ? '✅ Present' : '❌ MISSING');
        console.log('   DATABASE_URL:', process.env.DATABASE_URL ? '✅ Present' : '❌ MISSING');
        console.log('');

        // Check 2: Database Connection
        console.log('2️⃣ Checking Database Connection:');
        try {
            await prisma.$connect();
            console.log('   ✅ Database connected');
        } catch (error) {
            console.log('   ❌ Database connection failed:', error.message);
        }
        console.log('');

        // Check 3: Users in Database
        console.log('3️⃣ Checking Users:');
        const users = await prisma.user.findMany({
            include: { tenant: true }
        });

        if (users.length === 0) {
            console.log('   ❌ NO USERS FOUND!');
            console.log('   Run: node scripts/seed-users.js');
        } else {
            console.log(`   ✅ Found ${users.length} users:`);
            users.forEach((user, i) => {
                console.log(`\n   User ${i + 1}:`);
                console.log('   Email:', user.email);
                console.log('   Role:', user.role);
                console.log('   Status:', user.status);
                console.log('   Tenant:', user.tenant?.name || 'N/A');
                console.log('   Password Hash:', user.password.substring(0, 20) + '...');
            });
        }
        console.log('');

        // Check 4: Expected Hash
        console.log('4️⃣ Expected Password Hash for "password123":');
        const bcrypt = require('bcryptjs');
        const testPassword = 'password123';
        const testHash = await bcrypt.hash(testPassword, 10);
        console.log('   Generated Hash:', testHash.substring(0, 30) + '...');
        console.log('');

        // Check 5: Verify one user's password
        if (users.length > 0) {
            console.log('5️⃣ Testing Password Verification:');
            const testUser = users.find(u => u.email === 'admin@example.com') || users[0];
            console.log('   Testing user:', testUser.email);

            const isValid = await bcrypt.compare('password123', testUser.password);
            console.log('   Password "password123" valid:', isValid ? '✅ YES' : '❌ NO');

            if (!isValid) {
                console.log('\n   ⚠️  Password hash mismatch!');
                console.log('   This means the password in database is NOT "password123"');
                console.log('   Re-run seed script: node scripts/seed-users.js');
            }
        }
        console.log('');

        // Check 6: Tenants
        console.log('6️⃣ Checking Tenants:');
        const tenants = await prisma.tenant.findMany();
        console.log(`   Found ${tenants.length} tenants:`);
        tenants.forEach(tenant => {
            console.log('   -', tenant.name, `(${tenant.slug})`);
        });
        console.log('');

        // Summary
        console.log('📋 DIAGNOSIS SUMMARY:\n');

        const issues = [];

        if (!process.env.NEXTAUTH_SECRET) {
            issues.push('❌ NEXTAUTH_SECRET missing in .env');
        }

        if (!process.env.NEXTAUTH_URL) {
            issues.push('❌ NEXTAUTH_URL missing in .env');
        }

        if (users.length === 0) {
            issues.push('❌ No users in database');
        }

        if (tenants.length === 0) {
            issues.push('❌ No tenants in database');
        }

        if (issues.length > 0) {
            console.log('⚠️  ISSUES FOUND:');
            issues.forEach(issue => console.log('   ', issue));
            console.log('');
            console.log('📝 TO FIX:');
            console.log('   1. Create .env file with:');
            console.log('      NEXTAUTH_URL=http://localhost:3000');
            console.log('      NEXTAUTH_SECRET=your-32-char-secret-here');
            console.log('      DATABASE_URL="file:./dev.db"');
            console.log('');
            console.log('   2. Run: node scripts/seed-users.js');
            console.log('');
            console.log('   3. Restart server: npm run dev');
        } else {
            console.log('✅ ALL CHECKS PASSED!');
            console.log('');
            console.log('🎯 LOGIN CREDENTIALS:');
            console.log('   Email: admin@example.com');
            console.log('   Password: password123');
            console.log('');
            console.log('🌐 Login URL: http://localhost:3000/login');
        }

    } catch (error) {
        console.error('❌ Diagnosis failed:', error);
    } finally {
        await prisma.$disconnect();
    }
}

diagnose();
