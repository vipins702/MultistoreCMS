Write-Host "🚀 Setting up AI Configuration System..." -ForegroundColor Cyan
Write-Host ""

# Step 1: Add schema
Write-Host "📝 Step 1: Add LLM Model schema to Prisma" -ForegroundColor Yellow
Write-Host "Please add the content from SCHEMA-ADD-LLM.txt to the end of prisma/schema.prisma"
Write-Host ""
$confirmation = Read-Host "Have you added the schema? (y/n)"
if ($confirmation -ne 'y') {
    Write-Host "❌ Please add the schema first and run this script again" -ForegroundColor Red
    exit
}

# Step 2: Generate Prisma
Write-Host ""
Write-Host "⚙️  Step 2: Generating Prisma Client..." -ForegroundColor Yellow
npx prisma generate

# Step 3: Push to database
Write-Host ""
Write-Host "💾 Step 3: Updating database..." -ForegroundColor Yellow
npx prisma db push

# Step 4: Seed models
Write-Host ""
Write-Host "🌱 Step 4: Seeding LLM Models..." -ForegroundColor Yellow
node seed-llm-models.js

Write-Host ""
Write-Host "✅ Setup Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Make sure you're logged in as SUPERADMIN"
Write-Host "2. Navigate to /admin/platform/ai"
Write-Host "3. Enter your API keys for each provider"
Write-Host ""
Write-Host "Note: Only SUPERADMIN users can access AI Configuration" -ForegroundColor Yellow
