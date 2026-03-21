import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const VALID_OUTCOMES = ["approved", "approved_as_noted", "revise_resubmit", "rejected"]

const DEMO_TOKENS = [
  "demo-token-001",
  "demo-token-002",
  "demo-token-003",
  "demo-token-004",
  "demo-token-005",
  "demo-token-006",
  "demo-token-007",
  "demo-token-008",
  "demo-token-009",
  "demo-token-010",
]

export async function POST(
  request: Request,
  { params }: { params: { token: string } }
) {
  const { token } = params

  // Handle demo tokens — simulate success without DB write
  if (DEMO_TOKENS.includes(token)) {
    return NextResponse.json({ success: true, demo: true })
  }

  const body = await request.json()
  const { outcome, reviewer_name, review_notes } = body

  if (!outcome || !VALID_OUTCOMES.includes(outcome)) {
    return NextResponse.json({ error: "Invalid review outcome" }, { status: 400 })
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceKey || url.includes("placeholder") || serviceKey.includes("placeholder")) {
    // No valid DB config — simulate success
    return NextResponse.json({ success: true, demo: true })
  }

  const supabase = createClient(url, serviceKey)

  const { data: submittal, error: fetchError } = await supabase
    .from("submittals")
    .select("id, status")
    .eq("review_token", token)
    .single()

  if (fetchError || !submittal) {
    return NextResponse.json({ error: "Submittal not found" }, { status: 404 })
  }

  if (["approved", "approved_as_noted", "revise_resubmit", "rejected"].includes(submittal.status)) {
    return NextResponse.json({ error: "This submittal has already been reviewed" }, { status: 409 })
  }

  const { error: updateError } = await supabase
    .from("submittals")
    .update({
      status: outcome,
      reviewer_name: reviewer_name || null,
      review_notes: review_notes || null,
      reviewed_at: new Date().toISOString(),
    })
    .eq("review_token", token)

  if (updateError) {
    return NextResponse.json({ error: "Failed to save review" }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
