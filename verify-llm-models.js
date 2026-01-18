const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function verifyLLMModels() {
    console.log('🔍 Checking LLM Models Table...\n');

    const models = await prisma.lLMModel.findMany({
        orderBy: [
            { provider: 'asc' },
            { displayName: 'asc' }
        ]
    });

    if (models.length === 0) {
        console.log('❌ No models found in LLMModel table!');
        return;
    }

    console.log(`✅ Found ${models.length} models:\n`);

    const groupedByProvider = models.reduce((acc, model) => {
        if (!acc[model.provider]) acc[model.provider] = [];
        acc[model.provider].push(model);
        return acc;
    }, {});

    Object.keys(groupedByProvider).forEach(provider => {
        console.log(`\n📦 ${provider.toUpperCase()}:`);
        groupedByProvider[provider].forEach(model => {
            console.log(`   ✓ ${model.displayName} (${model.modelId}) - Category: ${model.category}`);
        });
    });
}

verifyLLMModels()
    .catch(e => {
        console.error('Error:', e.message);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
