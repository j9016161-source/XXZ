export default function DatenschutzPage() {
    return (
        <div className="min-h-screen bg-[#F9F7F2] text-[#2F3E3B] p-8 md:p-24 font-sans">
            <h1 className="text-4xl font-serif mb-12">Datenschutzerklärung</h1>

            <div className="max-w-2xl space-y-8 leading-relaxed">
                <section>
                    <h2 className="font-bold uppercase tracking-widest text-sm mb-2 opacity-60">1. Datenschutz auf einen Blick</h2>
                    <p>
                        Allgemeine Hinweise: Die folgenden Hinweise geben einen einfachen Überblick darüber, was mit Ihren personenbezogenen Daten passiert, wenn Sie diese Website besuchen.
                    </p>
                </section>

                <section className="p-6 bg-white/50 rounded-xl border border-[#2F3E3B]/10">
                    <h2 className="font-bold text-lg mb-4">Spezifischer Hinweis zur Biometrischen Video-Verarbeitung</h2>
                    <p className="mb-4">
                        AETERNA nutzt modernste "Edge AI" und "Serverless" Technologien für die Hautanalyse.
                    </p>
                    <ul className="list-disc pl-5 space-y-2">
                        <li><strong>Verarbeitung:</strong> Das von Ihnen aufgenommene Video wird analysiert, um spezifische Hautmetriken (Elastizität, Textur) abzuleiten.</li>
                        <li><strong>Speicherort:</strong> Die Verarbeitung erfolgt ausschließlich im flüchtigen Arbeitsspeicher (RAM).</li>
                        <li><strong>Keine Persistenz:</strong> Es findet <u>keine dauerhafte Speicherung</u> der Video-Rohdaten oder biometrischer Templates statt. Nach Abschluss der Analyse (ca. 4-6 Sekunden) wird der Datenstrom verworfen.</li>
                        <li><strong>Rechtsgrundlage:</strong> Art. 9 Abs. 2 lit. a DSGVO (Ausdrückliche Einwilligung).</li>
                    </ul>
                </section>

                <section>
                    <h2 className="font-bold uppercase tracking-widest text-sm mb-2 opacity-60">Hosting</h2>
                    <p>
                        Wir hosten die Inhalte unserer Website bei Vercel Inc. (USA).
                    </p>
                </section>

                <section>
                    <h2 className="font-bold uppercase tracking-widest text-sm mb-2 opacity-60">Zahlungsabwicklung</h2>
                    <p>
                        Zur Abwicklung von Zahlungen nutzen wir den Dienstleister Stripe.
                        Die Übermittlung Ihrer Zahlungsdaten an Stripe erfolgt auf Grundlage von Art. 6 Abs. 1 lit. b DSGVO (Vertragserfüllung).
                    </p>
                </section>
            </div>
        </div>
    );
}
