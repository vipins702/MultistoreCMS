const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log("🌱 Seeding AI Models...");

    const models = [
        {
            modelId: 'gemini-2.5-flash-image',
            displayName: 'Gemini 2.5 Flash (Vision)',
            provider: 'google',
            category: 'vision',
            costPer1kInput: 0.0001,
            costPer1kOutput: 0.0004,
            maxOutput: 500, // Default higher for images
            isActive: true
        },
        {
            modelId: 'gemini-3-pro-image-preview',
            displayName: 'Gemini 3 Pro (Preview)',
            provider: 'google',
            category: 'vision',
            costPer1kInput: 0.0002,
            costPer1kOutput: 0.0008,
            maxOutput: 500,
            isActive: true
        },
        {
            modelId: 'gemini-1.5-flash',
            displayName: 'Gemini 1.5 Flash',
            provider: 'google',
            category: 'text',
            costPer1kInput: 0.00005,
            costPer1kOutput: 0.00015,
            maxOutput: 1000,
            isActive: true
        }
    ];

    for (const m of models) {
        await prisma.lLMModel.upsert({
            where: {
                provider_modelId: {
                    provider: m.provider,
                    modelId: m.modelId
                }
            },
            update: m,
            create: m
        });
        console.log(`+ Upserted: ${m.displayName}`);
    }

    console.log("✅ Model Seeding Complete!");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
