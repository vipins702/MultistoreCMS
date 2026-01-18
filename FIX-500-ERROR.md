# 500 Error Fix Guide

## The Problem:
The AI Studio is getting a 500 error because:
1. Prisma client hasn't been regenerated
2. It doesn't recognize `systemSetting` model properly
3. Need to regenerate after schema changes

## Quick Fix:

**Restart your development server - this will regenerate Prisma client automatically!**

```bash
# Stop current server (Ctrl+C)
# Then restart:
npm run dev
```

## If That Doesn't Work:

### Manual Prisma Generation:
```bash
# Close your dev server first
# Then run:
npx prisma generate

# Then start dev server:
npm run dev
```

## Why This Happens:

When we added the LLMModel table to your schema, the Prisma client needs to be regenerated  to know about it. The dev server usually does this automatically on restart, but sometimes you need to do it manually.

## After Restart:

1. Go to `/admin/ai-studio`
2. Try generating again
3. Should work now (will use fallback mode until you add API key)
4. Check browser console and server logs for any errors

## Expected Behavior:

**Without API Key:**
- Shows "waiting for synthesis..."
- Returns default Unsplash image
- Warning: "Configure your Gemini API key"

**With API Key:**
- Calls real Gemini API
- Returns AI-enhanced images
- Real product descriptions

## Current Status:

You're seeing the 500 error because the code is trying to access the database, but Prisma client is out of sync.

**Solution**: Just restart your dev server!

---

**Next**: After restart, configure your Gemini API key at `/admin/platform/ai` to get real AI generation.
