import { NextResponse } from "next/server";
import Stripe from "stripe";
import { supabaseAdmin } from "@/lib/supabase-admin";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-03-25.dahlia",
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature") as string;

  let event: Stripe.Event;

  try {
    if (!webhookSecret) {
      console.error("STRIPE_WEBHOOK_SECRET is not set.");
      return NextResponse.json({ error: "Webhook secret missing" }, { status: 400 });
    }
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err: any) {
    console.error(`Webhook signature verification failed: ${err.message}`);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  console.log(`Processing Stripe event: ${event.type}`);

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.userId;
        const tierName = session.metadata?.tierName;

        if (!userId) {
          console.error("Missing userId in session metadata");
          break;
        }

        // Map Tier Name to Database Plan
        // Einzel-Report -> starter (One-time)
        // Pro-Flat -> pro (Subscription)
        // Enterprise -> enterprise (Subscription)
        let planValue = "free";
        if (tierName === "Einzel-Report") planValue = "starter";
        if (tierName === "Pro-Flat") planValue = "pro";
        if (tierName === "Enterprise") planValue = "enterprise";

        const updateData: any = {
          plan: planValue,
          stripe_customer_id: session.customer as string,
          updated_at: new Date().toISOString(),
        };

        if (session.subscription) {
          updateData.stripe_subscription_id = session.subscription as string;
        }

        const { error } = await supabaseAdmin
          .from("profiles")
          .update(updateData)
          .eq("id", userId);

        if (error) {
          console.error("Error updating profile after checkout:", error);
        } else {
          console.log(`Successfully upgraded user ${userId} to ${planValue}`);
          
          // -- Send Welcome Email --
          try {
            // Fetch profile for email/name
            const { data: userProfile } = await supabaseAdmin
              .from("profiles")
              .select("vorname, email")
              .eq("id", userId)
              .single();

            const recipientEmail = session.customer_details?.email || userProfile?.email;
            
            if (recipientEmail) {
              const { transporter } = await import("@/lib/mail");
              const { getWelcomeEmailHtml } = await import("@/lib/email-templates");
              
              await transporter.sendMail({
                from: `"NIS2-Panik-Übersetzer" <${process.env.STRATO_EMAIL_USER}>`,
                to: recipientEmail,
                subject: "Willkommen im NIS2-Panik-Übersetzer – Ihr Zugang ist freigeschaltet!",
                html: getWelcomeEmailHtml(userProfile?.vorname || "Kunde", tierName || "Premium"),
              });
              console.log(`Welcome email sent to ${recipientEmail}`);
            }
          } catch (mailErr) {
            console.error("Error sending welcome email:", mailErr);
          }
        }
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        
        // Find user by subscription ID
        const { data: profile, error: fetchError } = await supabaseAdmin
          .from("profiles")
          .select("id")
          .eq("stripe_subscription_id", subscription.id)
          .single();

        if (profile) {
          const { error: updateError } = await supabaseAdmin
            .from("profiles")
            .update({ 
              plan: "free",
              stripe_subscription_id: null,
              updated_at: new Date().toISOString()
            })
            .eq("id", profile.id);

          if (updateError) console.error("Error downgrading plan:", updateError);
          else console.log(`Subscription deleted: Downgraded user ${profile.id} to free`);
        }
        break;
      }

      // Add more cases if needed (e.g. invoice.payment_failed)
    }

    return NextResponse.json({ received: true });
  } catch (err: any) {
    console.error("Webhook processing error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// Next.js config for raw body (not needed in App Router req.text() handles it)
