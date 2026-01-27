// Placeholder components - will be fully implemented later
// These allow the theme to render without errors

import Link from "next/link";
export { default as AnnouncementBar } from './AnnouncementBar';

export function Header({ config, tenant, slug, menu }: any) {
    const menuItems = menu?.items || config.navLinks || [
        { label: 'Home', url: `/store/${slug}` },
        { label: 'Products', url: `/store/${slug}/products` }
    ];

    return (
        <header className="sticky top-0 z-50 bg-white border-b shadow-sm">
            <div className="max-w-7xl mx-auto px-4 py-4">
                <div className="flex items-center justify-between">
                    {/* Logo */}
                    <a href={`/store/${slug}`} className="text-2xl font-bold hover:opacity-80 transition-opacity">
                        {config.logoText || tenant.name}
                    </a>

                    {/* Navigation */}
                    <nav className="hidden md:flex items-center gap-8">
                        {menuItems.map((item: any, i: number) => (
                            <div key={i} className="relative group">
                                <a
                                    href={item.url?.startsWith('http') ? item.url : (item.url?.startsWith('/') || item.href?.startsWith('/') ? `/store/${slug}${item.url || item.href}` : item.url || item.href)}
                                    className="text-sm font-medium text-gray-700 hover:text-black transition-colors flex items-center gap-1"
                                >
                                    {item.label || item.title}
                                    {item.children && item.children.length > 0 && <span>▼</span>}
                                </a>

                                {item.children && item.children.length > 0 && (
                                    <div className="absolute left-0 mt-2 w-48 bg-white border border-gray-100 shadow-xl rounded-xl py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                                        {item.children.map((child: any, j: number) => (
                                            <a
                                                key={j}
                                                href={child.url.startsWith('http') ? child.url : `/store/${slug}${child.url.startsWith('/') ? child.url : '/' + child.url}`}
                                                className="block px-4 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50 hover:text-black"
                                            >
                                                {child.label}
                                            </a>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </nav>

                    {/* Actions */}
                    <div className="flex items-center gap-4">
                        <a href={`/store/${slug}/products`} className="md:hidden text-gray-700 hover:text-black">
                            🛍️
                        </a>
                        <a href={`/store/${slug}/cart`} className="flex items-center gap-2 px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors text-sm font-medium">
                            🛒 Cart
                        </a>
                    </div>
                </div>
            </div>
        </header>
    );
}

export function HeroSlider({ config }: any) {
    const slides = config.slides || [];
    if (slides.length === 0) return null;

    const firstSlide = slides[0];
    return (
        <section className="relative h-[70vh] bg-gray-900">
            {firstSlide.image ? (
                <img src={firstSlide.image} alt={firstSlide.title || ''} className="w-full h-full object-cover opacity-70" />
            ) : (
                <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900" />
            )}
            <div className="absolute inset-0 flex items-center justify-center text-white">
                <div className="text-center">
                    <h2 className="text-5xl font-bold mb-4">{firstSlide.title}</h2>
                    <p className="text-xl mb-8">{firstSlide.subtitle}</p>
                    {firstSlide.buttonText && (
                        <button className="bg-white text-black px-8 py-3 font-semibold">
                            {firstSlide.buttonText}
                        </button>
                    )}
                </div>
            </div>
        </section>
    );
}

export function CategoryStrip({ config, categories, slug }: any) {
    const cats = config.categories || categories || [];
    return (
        <section className="py-12">
            <div className="max-w-7xl mx-auto px-4">
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-6">
                    {cats.slice(0, 5).map((cat: any, i: number) => (
                        <Link key={i} href={`/store/${slug}/products?category=${cat.slug || cat.name.toLowerCase().replace(/\s+/g, '-')}`} className="text-center group cursor-pointer">
                            <div className="w-24 h-24 mx-auto rounded-full bg-gray-100 border border-gray-100 mb-3 overflow-hidden relative group-hover:shadow-lg transition-all duration-500">
                                {cat.image ? (
                                    <img src={cat.image} alt={cat.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                ) : cat.icon ? (
                                    <div className="w-full h-full flex items-center justify-center text-4xl">{cat.icon}</div>
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-3xl opacity-20">📁</div>
                                )}
                            </div>
                            <p className="text-xs font-black uppercase tracking-widest text-gray-900 group-hover:text-purple-600 transition-colors italic">{cat.name}</p>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}

export function ProductGrid({ config, products, slug }: any) {
    return (
        <section className="py-16 bg-gray-50">
            <div className="max-w-7xl mx-auto px-4">
                <h2 className="text-3xl font-bold text-center mb-12">{config.title}</h2>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                    {products.slice(0, config.limit || 4).map((product: any) => (
                        <div key={product.id} className="bg-white p-4">
                            <div className="aspect-square bg-gray-200 mb-4">
                                {product.images?.[0]?.url && (
                                    <img src={product.images[0].url} alt={product.name} className="w-full h-full object-cover" />
                                )}
                            </div>
                            <h3 className="font-semibold mb-2">{product.name}</h3>
                            <p className="text-lg font-bold">₹{product.price}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

export function ProductSlider({ config, products, slug }: any) {
    return (
        <section className="py-16">
            <div className="max-w-7xl mx-auto px-4">
                <h2 className="text-3xl font-bold mb-8">{config.title}</h2>
                <div className="flex gap-4 overflow-x-auto">
                    {products.slice(0, config.limit || 6).map((product: any) => (
                        <div key={product.id} className="flex-shrink-0 w-64 bg-white p-4">
                            <div className="aspect-square bg-gray-200 mb-4">
                                {product.images?.[0]?.url && (
                                    <img src={product.images[0].url} alt={product.name} className="w-full h-full object-cover" />
                                )}
                            </div>
                            <h3 className="font-semibold mb-2">{product.name}</h3>
                            <p className="text-lg font-bold">₹{product.price}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

export function PromoBanner({ config }: any) {
    return (
        <section className="relative py-20 bg-black text-white">
            {config.backgroundImage && (
                <img src={config.backgroundImage} alt="" className="absolute inset-0 w-full h-full object-cover opacity-40" />
            )}
            <div className="relative z-10 text-center max-w-4xl mx-auto px-4">
                <h2 className="text-4xl font-bold mb-4">{config.title}</h2>
                <p className="text-xl mb-8">{config.subtitle}</p>
                <button className="bg-white text-black px-8 py-3 font-semibold">
                    {config.buttonText}
                </button>
            </div>
        </section>
    );
}

export function Features({ config }: any) {
    const features = config.features || [];
    return (
        <section className="py-16 bg-gray-50">
            <div className="max-w-7xl mx-auto px-4">
                <h2 className="text-3xl font-bold text-center mb-12">{config.title}</h2>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                    {features.map((feature: any, i: number) => (
                        <div key={i} className="text-center">
                            <div className="text-4xl mb-4">✓</div>
                            <h3 className="font-semibold mb-2">{feature.title}</h3>
                            <p className="text-sm text-gray-600">{feature.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

export function SocialFeed({ config }: any) {
    const images = config.images || [];
    return (
        <section className="py-16">
            <div className="max-w-7xl mx-auto px-4">
                <h2 className="text-3xl font-bold text-center mb-12">{config.title}</h2>
                <div className="grid grid-cols-3 lg:grid-cols-6 gap-2">
                    {images.map((img: string, i: number) => (
                        <div key={i} className="aspect-square bg-gray-200">
                            <img src={img} alt="" className="w-full h-full object-cover" />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

export function Newsletter({ config }: any) {
    return (
        <section className="py-16 bg-black text-white">
            <div className="max-w-3xl mx-auto px-4 text-center">
                <h2 className="text-3xl font-bold mb-4">{config.title}</h2>
                <p className="mb-8">{config.subtitle}</p>
                <div className="flex gap-4 max-w-xl mx-auto">
                    <input
                        type="email"
                        placeholder={config.placeholder}
                        className="flex-1 px-4 py-3 bg-white/10 border border-white/30 text-white"
                    />
                    <button className="bg-white text-black px-8 py-3 font-semibold">
                        {config.buttonText}
                    </button>
                </div>
            </div>
        </section>
    );
}

export function Footer({ config, tenant, menu }: any) {
    const columns = menu?.items || config.columns || [];
    return (
        <footer className="bg-white border-t py-12">
            <div className="max-w-7xl mx-auto px-4">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                    {columns.map((col: any, i: number) => (
                        <div key={i}>
                            <h4 className="font-semibold mb-4 uppercase text-[10px] tracking-widest text-slate-400">{col.label}</h4>
                            <ul className="space-y-2">
                                {col.children?.map((link: any, j: number) => (
                                    <li key={j}>
                                        <a href={link.url} className="text-sm text-gray-600 hover:text-black transition-colors">
                                            {link.label}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
                <div className="mt-12 pt-8 border-t text-center text-sm text-gray-600">
                    {config.copyright}
                </div>
            </div>
        </footer>
    );
}
