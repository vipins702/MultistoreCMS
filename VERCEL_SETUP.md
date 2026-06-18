# Vercel Deployment Guide

## Build Process

The build process has been optimized to reduce Vercel build times:

```bash
# Local build (same as Vercel)
npm run build

# Database sync (run separately, NOT during build)
npm run db:sync
```

### Why separate `db:sync`?

`prisma db push --accept-data-loss` can take 10-20+ minutes, especially on large databases. Running it during the build causes:
- 45+ minute builds
- Frequent timeouts
- Wasted Vercel compute resources

### Deployment Flow

**First deploy (fresh environment):**
1. Push to GitHub
2. Vercel builds (just Next.js, no DB sync)
3. After build succeeds, run manually: `npm run db:sync` in your local environment or:
   ```bash
   VERCEL_ENV=production DATABASE_URL="your-prod-db" npm run db:sync
   ```

**Subsequent deploys:**
- Just push to GitHub
- Vercel builds (3-8 min with these optimizations)
- DB schema is already in sync
- If you add migrations, run `npm run db:sync` manually before deploying

### Manual Database Sync

If you need to sync the DB to a Vercel environment:

```bash
# On your local machine with access to both:
DATABASE_URL="postgresql://..." npm run db:sync
```

## Optimizations Applied

✅ Removed `prisma db push` from build script
✅ Added `.vercelignore` to skip unnecessary files
✅ Configured `vercel.json` for optimal caching
✅ Added Next.js build optimizations in `next.config.ts`
✅ Enabled SWC minification
✅ Disabled source maps in production

## Expected Build Time

- **Before:** 45-60 minutes (timeout)
- **After:** 5-8 minutes on Standard machine
- **With Elastic Machine (Pro):** 2-4 minutes

## Troubleshooting

**Build still slow?**
- Check Vercel Function Logs for bottlenecks
- Consider upgrading to Elastic Build Machine (Pro tier)

**"DATABASE_URL not set" error?**
- Add `DATABASE_URL` to Vercel Environment Variables
- Value should point to your production PostgreSQL database

**Schema out of sync?**
- Run `npm run db:sync` locally
- Or re-run deployment if it failed
