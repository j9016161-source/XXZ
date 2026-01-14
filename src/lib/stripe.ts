/**
 * @Agent-Identity
 * Name: StripeClient
 * Type: Business-Logic
 *
 * @Agent-Mission
 * Context: Generates checkout links and manages server-side stripe calls.
 *
 * @Agent-Compliance (Red Lines)
 * Restrictions: MVP version uses static links or simple mappings.
 */

import Stripe from 'stripe';

// Fallback for build/dev if key is missing (prevents build crash)
const STRIPE_KEY = process.env.STRIPE_SECRET_KEY || "sk_test_mock_key_for_build";

if (!process.env.STRIPE_SECRET_KEY) {
    console.warn("⚠️ STRIPE_SECRET_KEY missing. Using mock key for build.");
}

export const stripe = new Stripe(STRIPE_KEY, {
    apiVersion: '2024-12-18.acacia' as any, // Cast to any to bypass strict type version mismatches in bleeding edge types
    typescript: true,
});
