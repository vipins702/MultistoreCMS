import Image from "next/image";
import Link from "next/link";

interface HeaderProps {
    categories?: { name: string; slug: string }[];
}

export default function Header({ categories = [] }: HeaderProps) {
    return (
        <>
            {/* Top Bar */}
            <div className="bg-[#F5F5F5] border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-11">
                        {/* Left - Navigation Links */}
                        <nav className="hidden md:flex items-center gap-6 text-sm">
                            <Link href="/contact" className="text-[#253F4E] hover:text-[#61B482] font-medium">
                                Contact
                            </Link>
                            <Link href="/blog" className="text-[#253F4E] hover:text-[#61B482] font-medium">
                                Blog
                            </Link>
                            <Link href="/track-order" className="text-[#253F4E] hover:text-[#61B482] font-medium">
                                Order Tracking
                            </Link>
                        </nav>

                        {/* Center - Promo */}
                        <div className="flex items-center gap-2 text-sm">
                            <span className="text-[#253F4E] font-medium">Discount off 50%.</span>
                            <Link href="/shop" className="text-[#61B482] font-medium border-b border-[#61B482] hover:text-[#4CAF50]">
                                Shop Now →
                            </Link>
                        </div>

                        {/* Right - Help */}
                        <div className="hidden md:block text-sm text-[#253F4E]">
                            Need help? <span className="font-semibold">Call Us: +18001090</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Header */}
            <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-20">
                        {/* Logo */}
                        <Link href="/" className="flex items-center gap-2">
                            <div className="text-2xl font-bold text-[#253F4E]">
                                <span className="text-[#61B482]">Fresh</span>Mart
                            </div>
                        </Link>

                        {/* Search Bar */}
                        <div className="hidden lg:flex flex-1 max-w-2xl mx-8">
                            <div className="relative w-full">
                                <input
                                    type="search"
                                    placeholder="Search product"
                                    className="w-full px-6 py-3 pr-24 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#61B482] focus:border-transparent"
                                />
                                <button className="absolute right-0 top-0 h-full px-6 bg-[#253F4E] text-white rounded-full hover:bg-[#1a2d38] transition-colors">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                    </svg>
                                </button>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-6">
                            {/* Login */}
                            <Link href="/login" className="hidden md:flex items-center gap-2 text-[#253F4E] hover:text-[#61B482]">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                                <span className="font-medium">Login</span>
                            </Link>

                            {/* Compare */}
                            <button className="hidden md:flex items-center gap-2 text-[#253F4E] hover:text-[#61B482] relative">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                </svg>
                                <span className="font-medium">Compare</span>
                                <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#61B482] text-white text-xs rounded-full flex items-center justify-center">
                                    0
                                </span>
                            </button>

                            {/* Wishlist */}
                            <button className="flex items-center gap-2 text-[#253F4E] hover:text-[#61B482] relative">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                </svg>
                                <span className="hidden md:inline font-medium">Wishlist</span>
                                <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#61B482] text-white text-xs rounded-full flex items-center justify-center">
                                    0
                                </span>
                            </button>

                            {/* Cart */}
                            <Link href="/cart" className="flex items-center gap-3 relative border-l pl-6">
                                <svg className="w-6 h-6 text-[#253F4E]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                                </svg>
                                <span className="absolute -top-1 left-12 w-5 h-5 bg-[#61B482] text-white text-xs rounded-full flex items-center justify-center font-semibold">
                                    0
                                </span>
                            </Link>
                        </div>
                    </div>
                </div>
            </header>

            {/* Navigation Menu */}
            <nav className="bg-white border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        {/* Browse Categories Button */}
                        <div className="relative group">
                            <button className="px-6 py-2.5 bg-[#61B482] text-white rounded-md font-semibold hover:bg-[#4CAF50] transition-colors flex items-center gap-2">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                </svg>
                                Browse All Categories
                            </button>

                            {/* Dropdown for categories */}
                            <div className="absolute top-full left-0 w-64 bg-white border border-gray-200 shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                                {categories.map((cat) => (
                                    <Link
                                        key={cat.slug}
                                        href={`/category/${cat.slug}`}
                                        className="block px-6 py-3 hover:bg-gray-50 text-[#253F4E] hover:text-[#61B482] border-b border-gray-100 last:border-0"
                                    >
                                        {cat.name}
                                    </Link>
                                ))}
                            </div>
                        </div>

                        {/* Main Navigation */}
                        <div className="hidden md:flex items-center gap-8">
                            <Link href="/" className="text-[#253F4E] font-medium hover:text-[#61B482] flex items-center gap-1">
                                🏠 Home
                            </Link>
                            <Link href="/shop" className="text-[#253F4E] font-medium hover:text-[#61B482]">
                                Shop
                            </Link>
                            <Link href="/products" className="text-[#253F4E] font-medium hover:text-[#61B482]">
                                Products
                            </Link>
                            <Link href="/pages" className="text-[#253F4E] font-medium hover:text-[#61B482]">
                                Pages
                            </Link>
                            <Link href="/blog" className="text-[#253F4E] font-medium hover:text-[#61B482]">
                                Blog
                            </Link>
                            <Link href="/buy" className="text-[#61B482] font-semibold">
                                Buy Now
                            </Link>
                        </div>

                        {/* Support */}
                        <div className="hidden lg:flex items-center gap-3 text-[#253F4E]">
                            <svg className="w-6 h-6 text-[#61B482]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                            </svg>
                            <div className="flex flex-col">
                                <span className="text-2xl font-bold">190010088</span>
                                <span className="text-xs">Support Center</span>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>
        </>
    );
}
