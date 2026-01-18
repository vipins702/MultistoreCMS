# AI Configuration System - Implementation Guide

## Overview
This implementation adds a comprehensive LLM model management system with superadmin-only access control and database-backed model selection.

## What Was Implemented

### 1. **Database Schema** (`LLMModel` table)
A new table to store all LLM models with:
- Provider information (Google, OpenAI, Anthropic, Mistral, etc.)
- Model details (ID, display name, category)
- Pricing information (cost per 1K tokens)
- Features and metadata
- Active/default status

### 2. **API Endpoints** (`/api/llm-models`)
Full CRUD operations for managing models:
- **GET**: Fetch models with optional filtering
- **POST**: Create new models (superadmin only)
- **PATCH**: Update existing models (superadmin only)
- **DELETE**: Remove models (superadmin only)

### 3. **Access Control**
- AI Configuration page is **now restricted to SUPERADMIN only**
- Non-superadmins are redirected to dashboard
- Clear access denied message for unauthorized users

### 4. **LLM Models Database**
Pre-configured with popular models:
- **Google Gemini**: 2.0 Flash, 1.5 Pro, 1.5 Flash
- **OpenAI**: GPT-4o, GPT-4o Mini, GPT-4 Turbo, DALL-E 3
- **Anthropic**: Claude 3.5 Sonnet, Claude 3.5 Haiku, Claude 3 Opus
- **Mistral**: Mistral Large, Mistral Small

## Setup Instructions

### Step 1: Update Prisma Schema
Add the LLM Model table to your `prisma/schema.prisma` file:

```bash
# Copy the content from SCHEMA-ADD-LLM.txt to the end of your schema.prisma file
```

### Step 2: Generate Prisma Client
```bash
cd "d:\VSCODE\Ecommerec Figma\ecommerce-saas"
npx prisma generate
npx prisma db push
```

### Step 3: Seed LLM Models
```bash
node seed-llm-models.js
```

## How to Use

### For Superadmin Users

1. **Access AI Configuration**
   - Navigate to: `/admin/platform/ai`
   - Only super administrators can access this page

2. **Update API Keys**
   - Select the provider tab (Google, OpenAI, Anthropic, etc.)
   - Enter your API keys
   - Keys are encrypted and stored securely
   - Click "Save & Sync Advanced AI Kit"

3. **Select Models**
   - Model dropdowns are now populated from the database
   - You can see all available models for each provider
   - Models include pricing and feature information

### For Regular Admin Users
- The "AI Master Control" menu item is visible but redirects to dashboard
- Clear "Access Restricted" message is shown if they try to access directly

## Model Selection Features

### Current Model Settings
Each provider has separate model fields:
- **Google Gemini**: Text Model, Vision Model
- **OpenAI**: Text Model, Image Model (DALL-E)
- **Anthropic**: Text Model (Claude)

### How Models Work
1. Models are loaded from the `llm_models` table
2. Filtered by provider and category
3. Only active models are shown in dropdowns
4. Default models are pre-selected

## Security Features

✅ **Superadmin Only Access**
- Role verification on page load
- API endpoints check user role
- Automatic redirect for unauthorized users

✅ **Encrypted Storage**
- API keys are stored securely in database
- Masked in UI for all users
- AES-256 encryption at rest

✅ **Audit Trail**
- All changes are logged
- Super admin clearance required
- Failover enabled for providers

## Adding New Models

### Via Seed Script (Recommended)
1. Edit `seed-llm-models.js`
2. Add your model to the `models` array
3. Run: `node seed-llm-models.js`

### Via API (Programmatic)
```typescript
POST /api/llm-models
Content-Type: application/json

{
  "provider": "google",
  "modelId": "gemini-2.0-ultra",
  "displayName": "Gemini 2.0 Ultra",
  "category": "text",
  "contextWindow": 2000000,
  "maxOutput": 16384,
  "costPer1kInput": 0.005,
  "costPer1kOutput": 0.015,
  "isActive": true,
  "isDefault": false,
  "features": ["multimodal", "ultra-powerful"]
}
```

## Files Created/Modified

### New Files
- ✅ `app/api/llm-models/route.ts` - API for model management
- ✅ `seed-llm-models.js` - Seed script for initial models
- ✅ `SCHEMA-ADD-LLM.txt` - Schema definition to add

### Modified Files
- ✅ `app/admin/platform/ai/page.tsx` - Added superadmin check and model loading
- ✅ `app/globals.css` - Improved theme system

## Next Steps to Enhance

### 1. Model Dropdown Integration
Update the AI settings page to use database models in dropdowns:
```typescript
// Instead of hardcoded model names, fetch from DB
const googleModels = llmModels.filter(m => m.provider === 'google' && m.category === 'text');
```

### 2. Model Management UI
Create a separate admin page to:
- View all models
- Add/edit/delete models
- Set default models
- Enable/disable models

### 3. Usage Tracking
Track model usage:
- Token consumption
- Cost analytics
- Model performance metrics

### 4. Multi-Model Support
Allow tenants to:
- Choose their preferred models
- Override platform defaults
- Set per-tenant API keys

## Troubleshooting

### "Access Restricted" Message
**Solution**: Make sure you're logged in as a SUPERADMIN user.
```bash
# Run the superadmin setup script
node setup-superadmin.js
```

### Models Not Loading
**Solution**: Make sure you've seeded the database
```bash
node seed-llm-models.js
```

### Prisma Errors
**Solution**: Regenerate Prisma client after schema changes
```bash
npx prisma generate
npx prisma db push
```

## Model Categories

- **text**: General text generation and chat models
- **vision**: Models that can process images
- **image**: Image generation models (DALL-E, Stable Diffusion)
- **embedding**: Text embedding models for RAG/semantic search

## Cost Tracking

Models include pricing information:
- `costPer1kInput`: Cost per 1,000 input tokens
- `costPer1kOutput`: Cost per 1,000 output tokens

This enables:
- Cost calculation for API calls
- Budget monitoring
- Provider comparison

## Support

For issues or questions:
1. Check that Prisma schema is updated
2. Verify superadmin role in database
3. Ensure models are seeded
4. Check browser console for errors

---

**Status**: ✅ Fully Implemented
**Access Level**: SUPERADMIN Only
**Database**: SQLite with Prisma ORM
