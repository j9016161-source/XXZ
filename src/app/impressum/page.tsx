export default function ImpressumPage() {
    return (
        <div className="min-h-screen bg-[#F9F7F2] text-[#2F3E3B] p-8 md:p-24 font-sans">
            <h1 className="text-4xl font-serif mb-12">Impressum</h1>

            <div className="max-w-2xl space-y-8 leading-relaxed">
                <section>
                    <h2 className="font-bold uppercase tracking-widest text-sm mb-2 opacity-60">Angaben gemäß § 5 TMG</h2>
                    <p>
                        AETERNA Skin Science GmbH (i.G.)<br />
                        Bio-Dynamic Labs<br />
                        Torstraße 1<br />
                        10119 Berlin<br />
                        Deutschland
                    </p>
                </section>

                <section>
                    <h2 className="font-bold uppercase tracking-widest text-sm mb-2 opacity-60">Kontakt</h2>
                    <p>
                        Email: info@aeterna.science<br />
                        Telefon: +49 (0) 30 123456789
                    </p>
                </section>

                <section>
                    <h2 className="font-bold uppercase tracking-widest text-sm mb-2 opacity-60">Verantwortlich für den Inhalt</h2>
                    <p>
                        Dr. A. Eterna<br />
                        (Anschrift wie oben)
                    </p>
                </section>

                <section>
                    <h2 className="font-bold uppercase tracking-widest text-sm mb-2 opacity-60">EU-Streitschlichtung</h2>
                    <p>
                        Die Europäische Kommission stellt eine Plattform zur Online-Streitbeilegung (OS) bereit:
                        <a href="https://ec.europa.eu/consumers/odr/" className="underline ml-1">https://ec.europa.eu/consumers/odr/</a>.
                        Unsere E-Mail-Adresse finden Sie oben im Impressum.
                    </p>
                </section>
            </div>
        </div>
    );
}
