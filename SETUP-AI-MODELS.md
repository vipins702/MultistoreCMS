# Quick Setup Guide for AI Configuration with Model Dropdowns

## Setup Steps:

### 1. Add LLM Model Table to Schema
```bash
# Open prisma/schema.prisma and add at the end:

model LLMModel {
  id          String   @id @default(uuid())
  provider    String   // 'google', 'openai', 'anthropic', 'mistral', etc.
  modelId     String   // 'gemini-1.5-pro', 'gpt-4', 'claude-3-opus', etc.
  displayName String   // Human-readable name
  category    String   // 'text', 'vision', 'image', 'embedding'
  contextWindow Int?   // Max tokens for context
  maxOutput   Int?     // Max output tokens
  costPer1kInput Float? // Cost per 1K input tokens
  costPer1kOutput Float? // Cost per 1K output tokens
  isActive    Boolean  @default(true)
  isDefault   Boolean  @default(false)
  features    String?  // JSON array of features
  metadata    String?  // Additional JSON metadata
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@unique([provider, modelId])
  @@map("llm_models")
}
```

### 2. Generate Prisma Client and Update Database
```bash
npx prisma generate
npx prisma db push
```

### 3. Seed the Models
```bash
node seed-llm-models.js
```

This will add models like:
- **Google**: Gemini 2.0 Flash, Gemini 1.5 Pro, Gemini 1.5 Flash
- **OpenAI**: GPT-4o, GPT-4o Mini, GPT-4 Turbo, DALL-E 3
- **Anthropic**: Claude 3.5 Sonnet, Claude 3.5 Haiku, Claude 3 Opus

### 4. Make Sure You're a SUPER_ADMIN
```bash
node make-superadmin.js your-email@example.com
```

### 5. Access AI Configuration
Navigate to: `/admin/platform/ai`

You should now see:
- ✅ Model dropdowns showing "Gemini 1.5 Flash", "Gemini 2.0 Flash", etc.
- ✅ Models filtered by provider and category
- ✅ Professional display names instead of technical IDs

## Example Models You'll See:

### Google Gemini (Text Category)
- Gemini 2.0 Flash (Experimental)
- Gemini 1.5 Pro
- Gemini 1.5 Flash ← This is what you should select

### OpenAI (Text Category)
- GPT-4o
- GPT-4o Mini
- GPT-4 Turbo

### OpenAI (Image Category)
- DALL-E 3

### Anthropic (Text Category)
- Claude 3.5 Sonnet
- Claude 3.5 Haiku
- Claude 3 Opus

## Troubleshooting

### If dropdowns are empty:
1. Make sure you ran `node seed-llm-models.js`
2. Check if models exist: `npx prisma studio` → Open LLMModel table

### If you can't access the page:
1. Make sure your role is SUPER_ADMIN: `node make-superadmin.js your@email.com`
2. Log out and log back in

### If you get Prisma errors:
1. Make sure the schema is updated
2. Run `npx prisma generate` again
3. Run `npx prisma db push` again

---

**After this setup, your AI Configuration will show beautiful model dropdowns populated from the database!**
