const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seedLLMModels() {
    console.log('🤖 Seeding LLM Models...');

    const models = [
        // Google Gemini Models
        {
            provider: 'google',
            modelId: 'gemini-2.0-flash-exp',
            displayName: 'Gemini 2.0 Flash (Experimental)',
            category: 'text',
            contextWindow: 1000000,
            maxOutput: 8192,
            costPer1kInput: 0,
            costPer1kOutput: 0,
            isActive: true,
            isDefault: false,
            features: JSON.stringify(['multimodal', 'fast', 'experimental']),
        },
        {
            provider: 'google',
            modelId: 'gemini-1.5-pro',
            displayName: 'Gemini 1.5 Pro',
            category: 'text',
            contextWindow: 2000000,
            maxOutput: 8192,
            costPer1kInput: 0.00125,
            costPer1kOutput: 0.005,
            isActive: true,
            isDefault: true,
            features: JSON.stringify(['multimodal', 'large-context', 'production']),
        },
        {
            provider: 'google',
            modelId: 'gemini-1.5-flash',
            displayName: 'Gemini 1.5 Flash',
            category: 'text',
            contextWindow: 1000000,
            maxOutput: 8192,
            costPer1kInput: 0.000075,
            costPer1kOutput: 0.0003,
            isActive: true,
            isDefault: false,
            features: JSON.stringify(['multimodal', 'fast', 'cost-effective']),
        },

        // OpenAI Models
        {
            provider: 'openai',
            modelId: 'gpt-4o',
            displayName: 'GPT-4o',
            category: 'text',
            contextWindow: 128000,
            maxOutput: 4096,
            costPer1kInput: 0.0025,
            costPer1kOutput: 0.01,
            isActive: true,
            isDefault: false,
            features: JSON.stringify(['multimodal', 'vision', 'latest']),
        },
        {
            provider: 'openai',
            modelId: 'gpt-4o-mini',
            displayName: 'GPT-4o Mini',
            category: 'text',
            contextWindow: 128000,
            maxOutput: 16384,
            costPer1kInput: 0.00015,
            costPer1kOutput: 0.0006,
            isActive: true,
            isDefault: false,
            features: JSON.stringify(['fast', 'cost-effective', 'multimodal']),
        },
        {
            provider: 'openai',
            modelId: 'gpt-4-turbo',
            displayName: 'GPT-4 Turbo',
            category: 'text',
            contextWindow: 128000,
            maxOutput: 4096,
            costPer1kInput: 0.01,
            costPer1kOutput: 0.03,
            isActive: true,
            isDefault: false,
            features: JSON.stringify(['vision', 'large-context']),
        },
        {
            provider: 'openai',
            modelId: 'dall-e-3',
            displayName: 'DALL-E 3',
            category: 'image',
            contextWindow: null,
            maxOutput: null,
            costPer1kInput: null,
            costPer1kOutput: null,
            isActive: true,
            isDefault: true,
            features: JSON.stringify(['image-generation', 'high-quality']),
        },

        // Anthropic Claude Models
        {
            provider: 'anthropic',
            modelId: 'claude-3-5-sonnet-20241022',
            displayName: 'Claude 3.5 Sonnet',
            category: 'text',
            contextWindow: 200000,
            maxOutput: 8192,
            costPer1kInput: 0.003,
            costPer1kOutput: 0.015,
            isActive: true,
            isDefault: false,
            features: JSON.stringify(['vision', 'coding', 'analysis']),
        },
        {
            provider: 'anthropic',
            modelId: 'claude-3-5-haiku-20241022',
            displayName: 'Claude 3.5 Haiku',
            category: 'text',
            contextWindow: 200000,
            maxOutput: 8192,
            costPer1kInput: 0.0008,
            costPer1kOutput: 0.004,
            isActive: true,
            isDefault: false,
            features: JSON.stringify(['fast', 'cost-effective']),
        },
        {
            provider: 'anthropic',
            modelId: 'claude-3-opus-20240229',
            displayName: 'Claude 3 Opus',
            category: 'text',
            contextWindow: 200000,
            maxOutput: 4096,
            costPer1kInput: 0.015,
            costPer1kOutput: 0.075,
            isActive: true,
            isDefault: false,
            features: JSON.stringify(['powerful', 'reasoning', 'complex-tasks']),
        },

        // Mistral Models
        {
            provider: 'mistral',
            modelId: 'mistral-large-latest',
            displayName: 'Mistral Large',
            category: 'text',
            contextWindow: 128000,
            maxOutput: 4096,
            costPer1kInput: 0.002,
            costPer1kOutput: 0.006,
            isActive: true,
            isDefault: false,
            features: JSON.stringify(['multilingual', 'coding', 'reasoning']),
        },
        {
            provider: 'mistral',
            modelId: 'mistral-small-latest',
            displayName: 'Mistral Small',
            category: 'text',
            contextWindow: 32000,
            maxOutput: 4096,
            costPer1kInput: 0.0002,
            costPer1kOutput: 0.0006,
            isActive: true,
            isDefault: false,
            features: JSON.stringify(['fast', 'cost-effective']),
        },
    ];

    for (const model of models) {
        try {
            await prisma.lLMModel.upsert({
                where: {
                    provider_modelId: {
                        provider: model.provider,
                        modelId: model.modelId,
                    },
                },
                update: model,
                create: model,
            });
            console.log(`✅ ${model.displayName}`);
        } catch (error) {
            console.error(`❌ Failed to seed ${model.displayName}:`, error);
        }
    }

    console.log('✅ LLM Models seeded successfully!');
}

seedLLMModels()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
