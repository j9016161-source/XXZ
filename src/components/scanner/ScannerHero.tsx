import React from 'react';
import { ScanFace } from 'lucide-react';

interface ScannerHeroProps {
    onStart: () => void;
}

export default function ScannerHero({ onStart }: ScannerHeroProps) {
    return (
        <div className="relative w-full h-[100dvh] bg-[#F9F7F2] overflow-hidden flex flex-col items-center justify-center">
            <div className="relative w-full max-w-md aspect-[9/16] bg-[#2F3E3B]/5 rounded-2xl overflow-hidden flex flex-col items-center justify-center p-8 border border-[#2F3E3B]/10">
                {/* Abstract Face Wireframe / Placeholder */}
                <div className="w-48 h-48 rounded-full border-2 border-[#8C9E8E] flex items-center justify-center mb-8 relative group">
                    <div className="absolute inset-0 rounded-full border border-[#8C9E8E] opacity-50 scale-110"></div>
                    <div className="absolute inset-0 rounded-full border border-[#8C9E8E] opacity-30 scale-125"></div>
                    <ScanFace className="w-16 h-16 text-[#2F3E3B] opacity-80" />
                </div>

                <h1 className="text-3xl font-serif text-[#2F3E3B] mb-4 text-center">
                    Bio-Dynamic<br />Skin Analysis
                </h1>
                <p className="text-center text-[#2F3E3B]/60 mb-12 max-w-xs leading-relaxed">
                    Discover your skin's elasticity and vitality through our advanced temporal video analysis.
                </p>

                <button
                    onClick={onStart}
                    className="bg-[#2F3E3B] text-[#F9F7F2] font-bold text-lg px-10 py-5 rounded-full shadow-2xl hover:scale-105 transition-all duration-300 relative overflow-hidden group"
                >
                    <span className="relative z-10">Start Analysis</span>
                    <div className="absolute inset-0 bg-[#3A4D49] transform scale-x-0 origin-left group-hover:scale-x-100 transition-transform duration-300 ease-out"></div>
                </button>
            </div>

            <div className="absolute bottom-8 text-xs text-[#2F3E3B]/40 uppercase tracking-widest">
                Powered by Aeterna Engine v1.0
            </div>
        </div>
    );
}
