import { headers } from "next/headers";
import { stripe } from "@/lib/stripe";
import Stripe from "stripe";

/**
 * @Agent-Identity
 * Name: StripeWebhook
 * Type: Automation
 * 
 * @Agent-Mission
 * Context: Handles post-purchase events.
 * Actions: 
 * 1. Verify Signature. 
 * 2. Update User Status (to 'active_protocol').
 * 3. Trigger 'Resend' Email (Mocked).
 */

export async function POST(req: Request) {
    const body = await req.text();
    const signature = (await headers()).get("stripe-signature") as string;

    let event: Stripe.Event;

    try {
        if (!process.env.STRIPE_WEBHOOK_SECRET) throw new Error("Missing Webhook Secret");
        event = stripe.webhooks.constructEvent(
            body,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET
        );
    } catch (err: any) {
        return new Response(`Webhook Error: ${err.message}`, { status: 400 });
    }

    if (event.type === "checkout.session.completed") {
        const session = event.data.object as Stripe.Checkout.Session;

        console.log("✅ Checkout Completed!", {
            email: session.customer_details?.email,
            routine: session.metadata?.recommended_routine_id
        });

        // TODO: Supabase Update
        // await supabase.from('users').update({ status: 'active_protocol' }).eq('email', session.customer_details?.email);

        // TODO: Trigger Email
        // console.log(`📧 Sending confirmation to ${session.customer_details?.email}: "Dein Elastizitäts-Profil ist gespeichert."`);
    }

    return new Response(null, { status: 200 });
}
