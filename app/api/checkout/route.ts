import { NextResponse } from "next/server"
import { hasStripeKey, getStripe } from "@/lib/stripe"

const PLAN_PRICES: Record<string, string> = {
  pro: process.env.STRIPE_PRO_PRICE_ID || "price_pro_placeholder",
  enterprise: process.env.STRIPE_ENTERPRISE_PRICE_ID || "price_enterprise_placeholder",
}

export async function POST(request: Request) {
  if (!hasStripeKey()) {
    return NextResponse.json({ demoMode: true })
  }

  const { plan } = await request.json()
  const priceId = PLAN_PRICES[plan]

  if (!priceId || priceId.includes("placeholder")) {
    return NextResponse.json({ demoMode: true })
  }

  try {
    const stripe = getStripe()
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${appUrl}/dashboard?checkout=success`,
      cancel_url: `${appUrl}/pricing`,
    })

    return NextResponse.json({ url: session.url })
  } catch {
    return NextResponse.json({ demoMode: true })
  }
}
