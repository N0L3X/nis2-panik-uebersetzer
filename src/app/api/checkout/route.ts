import { NextResponse } from "next/server";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-03-25.dahlia",
});

export async function POST(req: Request) {
  try {
    const { priceId, userId, userEmail, tierName } = await req.json();

    if (!priceId) {
      return NextResponse.json({ error: "No priceId provided" }, { status: 400 });
    }

    // Create Checkout Sessions from body params.
    const unitAmount = 
      tierName === "Einzel-Report" ? 9700 : 
      tierName === "Pro-Flat" ? 4900 : 
      tierName === "Enterprise" ? 29900 : 
      49900; // Fallback

    const session = await stripe.checkout.sessions.create({
      invoice_creation: {
        enabled: true,
      },
      line_items: [
        {
          price_data: {
            currency: "eur",
            product_data: {
              name: `NIS2-Panik-Übersetzer: ${tierName}`,
              description: tierName === "Einzel-Report" 
                ? "Vollständiger KI-Audit-Report & Compliance-Zertifikat." 
                : "Laufende Monitoring & Enterprise Compliance Support.",
            },
            unit_amount: unitAmount,
            recurring: (tierName === "Pro-Flat" || tierName === "Enterprise") ? { interval: "month" } : undefined,
          },
          quantity: 1,
        },
      ],
      mode: (tierName === "Pro-Flat" || tierName === "Enterprise") ? "subscription" : "payment",
      success_url: `${req.headers.get("origin")}/?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${req.headers.get("origin")}/?canceled=true`,
      customer_email: userEmail,
      metadata: {
        userId,
        tierName,
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (err: any) {
    console.error("Stripe Checkout Error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
