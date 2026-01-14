"use client";

import { useEffect } from "react";
import { AlertCircle } from "lucide-react";

export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <html lang="de">
            <body className="bg-[#F9F7F2] flex items-center justify-center min-h-screen p-6">
                <div className="max-w-md text-center">
                    <div className="inline-flex p-4 bg-[#2F3E3B]/10 rounded-full text-[#2F3E3B] mb-6">
                        <AlertCircle size={32} />
                    </div>
                    <h2 className="text-2xl font-serif text-[#2F3E3B] mb-4">Signal unterbrochen.</h2>
                    <p className="text-[#2F3E3B]/70 mb-8 leading-relaxed">
                        Die Synchronisation mit dem Bio-Server wurde unterbrochen.
                        Die Integrität der Analyse ist gewährleistet, bitte laden Sie das Interface neu.
                    </p>
                    <button
                        onClick={() => reset()}
                        className="bg-[#2F3E3B] text-[#F9F7F2] font-bold py-3 px-8 rounded-full hover:bg-[#1a2422] transition-colors"
                    >
                        System Neu Verbinden
                    </button>
                </div>
            </body>
        </html>
    );
}
