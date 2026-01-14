export default function AGBPage() {
    return (
        <div className="min-h-screen bg-[#F9F7F2] text-[#2F3E3B] p-8 md:p-24 font-sans">
            <h1 className="text-4xl font-serif mb-12">Allgemeine Geschäftsbedingungen (AGB)</h1>

            <div className="max-w-2xl space-y-8 leading-relaxed">
                <section>
                    <h2 className="font-bold uppercase tracking-widest text-sm mb-2 opacity-60">§ 1 Geltungsbereich</h2>
                    <p>
                        Für die Geschäftsbeziehung zwischen AETERNA Skin Science (nachfolgend „Anbieter“) und dem Kunden (nachfolgend „Kunde“) gelten ausschließlich die nachfolgenden Allgemeinen Geschäftsbedingungen.
                    </p>
                </section>

                <section>
                    <h2 className="font-bold uppercase tracking-widest text-sm mb-2 opacity-60">§ 2 Leistungsbeschreibung & Disclaimer</h2>
                    <p className="mb-4">
                        Der Anbieter stellt dem Kunden eine KI-gestützte Hautanalyse sowie entsprechende Produktempfehlungen zur Verfügung.
                    </p>
                    <p className="font-bold">
                        Wichtiger Hinweis: Die Ergebnisse der Analyse stellen keine medizinische Diagnose dar und ersetzen nicht den Rat eines Dermatologen.
                    </p>
                </section>

                <section>
                    <h2 className="font-bold uppercase tracking-widest text-sm mb-2 opacity-60">§ 3 Vertragsschluss</h2>
                    <p>
                        Durch Anklicken des Buttons „Kostenpflichtig bestellen“ im Checkout-Prozess geben Sie eine verbindliche Bestellung der im Warenkorb enthaltenen Waren ab.
                    </p>
                </section>

                <section>
                    <h2 className="font-bold uppercase tracking-widest text-sm mb-2 opacity-60">§ 4 Abonnements</h2>
                    <p>
                        Sofern ein Abonnement (AETERNA Member) abgeschlossen wird, verlängert sich dieses automatisch um den gewählten Zeitraum, sofern es nicht fristgerecht gekündigt wird.
                    </p>
                </section>
            </div>
        </div>
    );
}
