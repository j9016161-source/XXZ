"use server";

import { stripe } from "@/lib/stripe";
import { headers } from "next/headers";

/**
 * @Agent-Identity
 * Name: createCheckoutSession
 * Type: Server-Action (Conversion Logic)
 * 
 * @Agent-Compliance
 * Conversion Strategy: Visualisierung der Video-Latenz zur Rechtfertigung des Bundle-Preises.
 * Legal: Nutzung von Stripe Embedded zur Vermeidung eigener PCI-DSS Last.
 */

// PRODUCT CATALOG (Hardcoded for MVP)
const PRODUCTS = {
    "bundle_reset": {
        name: "The Bio-Dynamic Reset Protocol",
        price: 14900, // €149.00
        currency: "eur",
        description: "Serum + Cream + Cleanser. Adressiert Tiefenstruktur & Elastizität."
    },
    "bundle_member": {
        name: "AETERNA Member Protocol",
        price: 11900, // €119.00
        currency: "eur",
        interval: "month",
        description: "Auto-Adjusted to your changing skin data."
    }
};

export async function createCheckoutSession(
    routineId: string,
    isSubscription: boolean = false
) {
    let origin = "http://localhost:3000";
    try {
        const headerList = await headers();
        origin = headerList.get("origin") || origin;
    } catch (e) {
        // Warning: Running outside request context (e.g. Test Script)
    }

    // 1. Bundle Logic: Always force the Reset Protocol for One-Time
    // If subscription, use Member Protocol.
    const productKey = isSubscription ? "bundle_member" : "bundle_reset";
    const product = PRODUCTS[productKey as keyof typeof PRODUCTS];

    // 2. Build Line Items
    const line_items: any[] = [{
        price_data: {
            currency: product.currency,
            product_data: {
                name: product.name,
                description: product.description,
                // images: ["..."] // Optional: Add product image URL
            },
            unit_amount: product.price,
            ...(isSubscription && { recurring: { interval: "month" } }),
        },
        quantity: 1,
    }];

    // 3. Create Session
    try {
        const session = await stripe.checkout.sessions.create({
            ui_mode: 'embedded',
            line_items: line_items,
            mode: isSubscription ? 'subscription' : 'payment',
            return_url: `${origin}/checkout/return?session_id={CHECKOUT_SESSION_ID}`,
            automatic_tax: { enabled: true },
            custom_text: {
                submit: { message: 'Rebound-Protokoll starten' },
                terms_of_service_acceptance: { message: 'Ich stimme der wiederkehrenden Analyse zu.' }
            },
            metadata: {
                recommended_routine_id: routineId
            }
        });

        return { clientSecret: session.client_secret };
    } catch (err: any) {
        console.error("Stripe Session Creation Failed:", err);
        throw new Error(err.message);
    }
}
