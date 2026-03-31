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
    const session = await stripe.checkout.sessions.create({
      line_items: [
        {
          // For early testing, we can use 'price_...' if we have real products, 
          // but since we are just starting, we'll use 'price_data' to create dynamic prices.
          price_data: {
            currency: "eur",
            product_data: {
              name: `NIS2-Panik-Übersetzer: ${tierName}`,
              description: tierName === "Audit-Pro" 
                ? "Vollständiger KI-Audit-Report & PDF-Export." 
                : "Laufende Compliance-Überwachung & Support.",
            },
            unit_amount: tierName === "Audit-Pro" ? 49900 : 15900, // in cents
            recurring: tierName === "Compliance-Flat" ? { interval: "month" } : undefined,
          },
          quantity: 1,
        },
      ],
      mode: tierName === "Compliance-Flat" ? "subscription" : "payment",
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
