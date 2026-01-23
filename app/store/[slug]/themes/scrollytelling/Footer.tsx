"use client";

import React from 'react';

export default function Footer() {
    return (
        <footer className="bg-slate-900 text-white py-32 px-10 border-t border-white/5">
            <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-20">
                <div className="space-y-8 col-span-1 md:col-span-2">
                    <h2 className="text-4xl font-black uppercase tracking-tighter">
                        METACAKE <span className="text-white/20 text-3xl">STUDIO</span>
                    </h2>
                    <p className="text-white/40 font-medium text-lg leading-relaxed max-w-sm">
                        Crafting scrollytelling experiences for the world's most premium patisseries.
                        Every bite is a narrative, every crumb a masterpiece.
                    </p>
                    <div className="flex gap-6">
                        {['Instagram', 'Twitter', 'LinkedIn'].map((s) => (
                            <a key={s} href="#" className="text-[10px] font-black uppercase tracking-widest text-white/20 hover:text-white transition-colors">
                                {s}
                            </a>
                        ))}
                    </div>
                </div>

                <div className="space-y-8">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-white/20">Collection</h4>
                    <ul className="space-y-4">
                        {['Velvet Bliss', 'Chocolate Truffle', 'Persian Pistachio', 'Seasonal Specials'].map((item) => (
                            <li key={item}>
                                <a href="#" className="text-sm font-bold text-white/60 hover:text-white transition-colors">
                                    {item}
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="space-y-8">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-white/20">Studio</h4>
                    <ul className="space-y-4">
                        {['Our Story', 'The Craft', 'Journal', 'Contact'].map((item) => (
                            <li key={item}>
                                <a href="#" className="text-sm font-bold text-white/60 hover:text-white transition-colors">
                                    {item}
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            <div className="max-w-7xl mx-auto mt-32 pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8">
                <p className="text-[8px] font-black uppercase tracking-widest text-white/20">
                    © 2026 METACAKE STUDIO. ALL RIGHTS RESERVED.
                </p>
                <div className="flex gap-10">
                    <a href="#" className="text-[8px] font-black uppercase tracking-widest text-white/10 hover:text-white">Privacy Policy</a>
                    <a href="#" className="text-[8px] font-black uppercase tracking-widest text-white/10 hover:text-white">Terms of Sale</a>
                </div>
            </div>
        </footer>
    );
}
