// Test product creation API
// Run this in browser console on http://localhost:3000

async function testProductCreation() {
    console.log("🧪 Testing product creation...");

    // Get tenant
    const tenantRes = await fetch("/api/tenants/latest");
    const tenantData = await tenantRes.json();
    console.log("✅ Tenant:", tenantData.tenant?.name);

    if (!tenantData.tenant) {
        console.error("❌ No tenant found!");
        return;
    }

    // Get categories
    const catRes = await fetch(`/api/categories?tenantId=${tenantData.tenant.id}`);
    const catData = await catRes.json();
    console.log("✅ Categories:", catData.categories?.length);

    if (!catData.categories || catData.categories.length === 0) {
        console.error("❌ No categories found!");
        return;
    }

    // Create test product
    const testProduct = {
        tenantId: tenantData.tenant.id,
        name: "Test Product " + Date.now(),
        description: "This is a test product",
        price: "99.99",
        comparePrice: "149.99",
        categoryId: catData.categories[0].id,
        stock: "10",
        sku: "",
        isFeatured: true,
        tags: "test",
        images: [
            { url: "💄", alt: "Test image" }
        ]
    };

    console.log("📤 Creating product:", testProduct);

    const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(testProduct)
    });

    const data = await res.json();

    if (res.ok) {
        console.log("✅ SUCCESS! Product created:", data.product);
    } else {
        console.error("❌ FAILED:", data);
    }

    return data;
}

// Run the test
testProductCreation();
