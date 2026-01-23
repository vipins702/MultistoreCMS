"use client";

import React, { useState, useEffect } from 'react';
import { ShoppingCart, Menu, X } from 'lucide-react';
import { Product } from './data';

export default function Navbar({ cake }: { cake: Product }) {
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <nav className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 py-6 px-10 ${scrolled ? "bg-black/10 backdrop-blur-2xl border-b border-white/5 py-4" : ""
            }`}>
            <div className="max-w-7xl mx-auto flex justify-between items-center">
                {/* Brand */}
                <div className="flex items-center gap-3">
                    <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shadow-2xl"
                        style={{ background: cake.gradient }}
                    >
                        ✨
                    </div>
                    <div className="flex flex-col">
                        <h1 className="text-xl font-black text-white uppercase tracking-tighter leading-none">
                            METACAKE <span className="text-white/40">STUDIO</span>
                        </h1>
                    </div>
                </div>

                {/* Desktop Nav */}
                <div className="hidden md:flex items-center gap-12">
                    {['Experience', 'Flavors', 'Craft', 'Order'].map((item) => (
                        <a
                            key={item}
                            href="#"
                            className="text-[10px] font-black uppercase tracking-[0.3em] text-white/60 hover:text-white transition-colors"
                        >
                            {item}
                        </a>
                    ))}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-6">
                    <button className="relative text-white/60 hover:text-white transition-colors">
                        <ShoppingCart size={20} />
                        <span className="absolute -top-2 -right-2 w-4 h-4 bg-white text-slate-900 rounded-full text-[8px] font-black flex items-center justify-center">0</span>
                    </button>
                    <button
                        className="px-8 py-3 bg-white text-slate-900 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-2xl transition-all hover:scale-105 active:scale-95"
                    >
                        Build Box
                    </button>
                    <button className="md:hidden text-white">
                        <Menu size={24} />
                    </button>
                </div>
            </div>
        </nav>
    );
}
