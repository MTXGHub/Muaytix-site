import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import Stripe from "npm:stripe@^22";

// Tells the thank-you page whether a Checkout Session really was a paid MuayTix booking, and what to report.
// It is read by the browser after Stripe sends the guest back, and it answers for paid bookings only.
//
// 30 December 2026 (Jason's Meta pixel brief): two fields were ADDED, nothing that was there before changed:
//   reservation_id  the booking's id (metadata.v2_reservation_id). The pixel uses it as the Purchase event id,
//                   so a later server-side event can be matched against the browser one and counted once.
//   refunded        true when any of the payment has been refunded. `paid` is deliberately left as it was, so
//                   whatever already reads this function behaves exactly as before; the pixel looks at
//                   `refunded` itself and sends nothing for a refunded payment.
// Everything else (the checks, the 404 for anything not paid, the origins allowed) is the version that was live.

const stripeSecretKey = Deno.env.get("STRIPE_SECRET_KEY");
if (!stripeSecretKey) throw new Error("STRIPE_SECRET_KEY is not configured");

const stripe = new Stripe(stripeSecretKey);
const allowedOrigins = new Set(["https://muaytix.com", "https://www.muaytix.com"]);
const zeroDecimalCurrencies = new Set(["BIF", "CLP", "DJF", "GNF", "ISK", "JPY", "KMF", "KRW", "PYG", "RWF", "UGX", "VND", "VUV", "XAF", "XOF", "XPF"]);

function headers(origin: string) {
  const allowed = allowedOrigins.has(origin) ? origin : "https://muaytix.com";
  return {
    "Access-Control-Allow-Origin": allowed,
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "content-type",
    "Cache-Control": "no-store",
    "Content-Type": "application/json",
  };
}

function json(body: Record<string, unknown>, status: number, origin: string) {
  return new Response(JSON.stringify(body), { status, headers: headers(origin) });
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin") ?? "";
  if (req.method === "OPTIONS") {
    return allowedOrigins.has(origin)
      ? new Response(null, { status: 204, headers: headers(origin) })
      : new Response(null, { status: 403 });
  }
  if (req.method !== "GET") return json({ error: "Method not allowed." }, 405, origin);
  if (!allowedOrigins.has(origin)) return json({ error: "Origin not allowed." }, 403, origin);

  const sessionId = new URL(req.url).searchParams.get("session_id")?.trim() ?? "";
  if (!/^cs_(test_|live_)?[A-Za-z0-9]+$/.test(sessionId)) {
    return json({ error: "Invalid session." }, 400, origin);
  }

  try {
    // The refund detail is a bonus. If Stripe will not give it (for example a key without charge access),
    // ask the way the live version always did, so the paid answer is never lost because of it.
    let session: Stripe.Checkout.Session;
    try {
      session = await stripe.checkout.sessions.retrieve(sessionId, { expand: ["payment_intent.latest_charge"] });
    } catch (_expandError) {
      session = await stripe.checkout.sessions.retrieve(sessionId);
    }
    const metadata = session.metadata ?? {};
    const isMuayTixV2 = metadata.source === "agent_tix_v2" && Boolean(metadata.v2_reservation_id);
    const isPaid = session.status === "complete" &&
      (session.payment_status === "paid" || session.payment_status === "no_payment_required");

    if (!isMuayTixV2 || !isPaid || !session.amount_total || !session.currency) {
      return json({ paid: false }, 404, origin);
    }

    // The charge is looked at only to say whether money has gone back. If it cannot be read, that is
    // "not refunded": the answer for a paid booking never turns into a failure because of it.
    const intent = typeof session.payment_intent === "object" ? session.payment_intent : null;
    const charge = intent && typeof intent.latest_charge === "object" ? intent.latest_charge : null;
    const refunded = Boolean(charge && (charge.refunded === true || (charge.amount_refunded ?? 0) > 0));

    const currency = session.currency.toUpperCase();
    const value = session.amount_total / (zeroDecimalCurrencies.has(currency) ? 1 : 100);
    return json({
      paid: true,
      transaction_id: session.id,
      value,
      currency,
      reservation_id: String(metadata.v2_reservation_id),
      refunded,
    }, 200, origin);
  } catch (error) {
    console.error("stripe-session-attribution failed", {
      sessionId,
      message: error instanceof Error ? error.message : String(error),
    });
    return json({ error: "Session unavailable." }, 404, origin);
  }
});
