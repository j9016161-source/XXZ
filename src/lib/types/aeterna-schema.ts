/**
 * EPHEMERAL STRATEGY (Stateless Video Pipeline)
 *
 * - Scanner: Hält Video-Blobs nur im RAM. Sofortige Garbage Collection nach Upload.
 * - Results Page: Erhält Ergebnisse via Server Actions. Das Video wird NIEMALS in einer DB gespeichert (Privacy First!).
 * - Checkout: Standard URL Query Params.
 */

/**
 * @Agent-Identity
 * Name: SafeSkinTerm
 * Type: Business-Logic
 *
 * @Agent-Mission
 * Context: Definiert das erlaubte Vokabular für kosmetische Attribute.
 * User-Action: Systemseitige Validierung von Analyse-Ergebnissen.
 *
 * @Agent-Contracts (Strict Coupling)
 * Input: N/A (Static Definition)
 * Output: Union Type der erlaubten Begriffe.
 * Dependencies: None
 *
 * @Agent-Compliance (Red Lines)
 * Restrictions: Begriffe wie 'Acne', 'Wound', 'Paralysis' sind verboten.
 */
export type SafeSkinTerm =
  | 'Hydration'       // Statisch
  | 'Texture'         // Statisch
  | 'Glow'            // Statisch
  | 'Elasticity'      // Dynamisch (Basis)
  | 'BounceBackRate'  // Dynamisch (Geschwindigkeit der Rückbildung)
  | 'DynamicBalance'; // Dynamisch (Verhalten unter Stress)

/**
 * @Agent-Identity
 * Name: ScanPayload
 * Type: Business-Logic
 *
 * @Agent-Mission
 * Context: Definiert den Daten-Vertrag für den Transfer vom Scanner (Frontend) zum Backend.
 * User-Action: User schließt den Scan-Vorgang ab und sendet Daten zur Analyse.
 *
 * @Agent-Contracts (Strict Coupling)
 * Input: Video Blob (Base64), Telemetrie-Daten, Fragebogen-Antworten.
 * Output: Payload Object für Server Action.
 * Dependencies: None (Pure Interface)
 *
 * @Agent-Compliance (Red Lines)
 * Restrictions: Keine Persistenz von Bio-Daten. Video nur im RAM.
 */
export interface ScanPayload {
  encodedVideo: string; // Base64 WebM, max 5MB, stripped metadata
  telemetry: {
    recordingDuration: number; // z.B. 5.0s
    expressionType: 'smile' | 'frown' | 'lift'; // Welche Bewegung wurde instruiert?
    timestamps: {
      neutral_start: number; // Sekunde 0.0 - User ist entspannt
      apex_peak: number;     // Sekunde 2.5 - Maximale Kontraktion (z.B. Lächeln)
      recovery_end: number;  // Sekunde 4.5 - Zurück zur Entspannung (Messpunkt für Elastizität)
    };
  };
  userEmail?: string; // Captured via Email Gate
  regionalAnalysis: {
    images: {
      neutral: string; // Full Face
      neutralEyes: string; // Crop
      neutralMouth: string; // Crop
      smile: string;   // Full Face
      smileEyes: string; // Crop
      smileMouth: string; // Crop
    };
    scores: {
      eyeSquintLeft: number;
      eyeSquintRight: number;
      mouthSmileAvg: number;
      nasolabialFold: number; // Simulated or deduced metric
    };
  };
  questionnaire: {
    ageRange: string;
    skinTypeInput: string;
    menopauseStage: 'peri' | 'meno' | 'post';
  };
}

/**
 * @Agent-Identity
 * Name: AnalysisResult
 * Type: Business-Logic
 *
 * @Agent-Mission
 * Context: Strukturiert die Analyse-Ergebnisse von Gemini für das Frontend.
 * User-Action: User empfängt personalisierte Haut-Analysen.
 *
 * @Agent-Contracts (Strict Coupling)
 * Input: Gemini Response Data.
 * Output: Strukturiertes Ergebnis-Objekt.
 * Dependencies: SafeSkinTerm
 *
 * @Agent-Compliance (Red Lines)
 * Restrictions: Strikte Typisierung der Metriken. Visual Summary has limited length.
 */
export interface AnalysisResult {
  metrics: {
    BounceBackRate: number; // 0-10
    Elasticity: number;     // 0-10
    Hydration: number;      // 0-10
    Texture: number;        // 0-10
    Glow: number;           // 0-10
    DynamicBalance: number; // 0-10 (Symmetry)
  };
  // Hinweis: 'BounceBackRate' von 10 bedeutet sofortige Glättung, 1 bedeutet verzögerte Glättung.
  temporal_insight: string; // Max 1 Satz. Z.B.: "Deine Haut benötigt 0.8s länger zur Entspannung als der Durchschnitt."
  visual_summary: string; // Max 140 chars, safe language
  recommended_routine_id: string; // Mapping zur Product DB
  comparisonImages?: {
    eyes: { neutral: string; smile: string; };
    mouth: { neutral: string; smile: string; };
  };
}

/**
 * @Agent-Identity
 * Name: CheckoutIntent
 * Type: Business-Logic
 *
 * @Agent-Mission
 * Context: Definiert die Parameter für den Checkout-Flow (Frontend -> Stripe).
 * User-Action: User klickt auf Kauf-Option.
 *
 * @Agent-Contracts (Strict Coupling)
 * Input: Product Selection.
 * Output: Query Params / State object.
 * Dependencies: None
 *
 * @Agent-Compliance (Red Lines)
 * Restrictions: Standard URL Query Params usage expected.
 */
export interface CheckoutIntent {
  sku_id: string;
  is_subscription: boolean;
}
