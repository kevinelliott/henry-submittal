"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { clsx } from "clsx"

type ReviewOutcome = "approved" | "approved_as_noted" | "revise_resubmit" | "rejected"

const OUTCOMES: { value: ReviewOutcome; label: string; description: string; icon: string; style: string; selectedStyle: string }[] = [
  {
    value: "approved",
    label: "Approved",
    description: "Submittal is approved. Fabrication/procurement may proceed.",
    icon: "✅",
    style: "border-slate-200 hover:border-green-300 hover:bg-green-50",
    selectedStyle: "border-green-400 bg-green-50 ring-2 ring-green-300",
  },
  {
    value: "approved_as_noted",
    label: "Approved as Noted",
    description: "Approved with minor comments. No resubmittal required.",
    icon: "✅",
    style: "border-slate-200 hover:border-lime-300 hover:bg-lime-50",
    selectedStyle: "border-lime-400 bg-lime-50 ring-2 ring-lime-300",
  },
  {
    value: "revise_resubmit",
    label: "Revise and Resubmit",
    description: "Significant changes required before fabrication.",
    icon: "🔄",
    style: "border-slate-200 hover:border-orange-300 hover:bg-orange-50",
    selectedStyle: "border-orange-400 bg-orange-50 ring-2 ring-orange-300",
  },
  {
    value: "rejected",
    label: "Rejected",
    description: "Does not comply with the contract documents.",
    icon: "❌",
    style: "border-slate-200 hover:border-red-300 hover:bg-red-50",
    selectedStyle: "border-red-400 bg-red-50 ring-2 ring-red-300",
  },
]

interface ReviewFormProps {
  token: string
  submittalTitle: string
  projectName: string
  isDemo?: boolean
}

export function ReviewForm({ token, submittalTitle, projectName, isDemo }: ReviewFormProps) {
  const router = useRouter()
  const [outcome, setOutcome] = useState<ReviewOutcome | null>(null)
  const [reviewerName, setReviewerName] = useState("")
  const [notes, setNotes] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [submitted, setSubmitted] = useState(false)

  const needsNotes = outcome === "approved_as_noted" || outcome === "revise_resubmit" || outcome === "rejected"

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!outcome) return

    setLoading(true)
    setError("")

    try {
      const res = await fetch(`/api/review/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          outcome,
          reviewer_name: reviewerName.trim() || null,
          review_notes: notes.trim() || null,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || "Failed to submit review. Please try again.")
        setLoading(false)
        return
      }

      setSubmitted(true)
      router.refresh()
    } catch {
      setError("Network error. Please check your connection and try again.")
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="text-center py-8">
        <div className="text-4xl mb-3">
          {outcome === "approved" && "✅"}
          {outcome === "approved_as_noted" && "✅"}
          {outcome === "revise_resubmit" && "🔄"}
          {outcome === "rejected" && "❌"}
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-2">Review Submitted</h3>
        <p className="text-slate-500 text-sm">
          Review submitted for <strong>{submittalTitle}</strong> — {projectName} has been notified.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {isDemo && (
        <div className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-700">
          <strong>Demo mode:</strong> This is a demo submittal. Your review will be simulated but not permanently saved.
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Outcome selector */}
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-3">
          Review Outcome *
        </label>
        <div className="grid sm:grid-cols-2 gap-3">
          {OUTCOMES.map((o) => (
            <button
              key={o.value}
              type="button"
              onClick={() => setOutcome(o.value)}
              className={clsx(
                "text-left rounded-xl border p-4 transition-all",
                outcome === o.value ? o.selectedStyle : o.style
              )}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-lg">{o.icon}</span>
                <span className="font-semibold text-slate-900 text-sm">{o.label}</span>
              </div>
              <p className="text-xs text-slate-500">{o.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Reviewer name */}
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-1">
          Reviewer Name
        </label>
        <input
          type="text"
          value={reviewerName}
          onChange={(e) => setReviewerName(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          placeholder="Sarah Chen, AIA"
        />
        <p className="text-xs text-slate-400 mt-1">Your name and credentials for the record</p>
      </div>

      {/* Notes */}
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-1">
          {outcome === "revise_resubmit"
            ? "Required Changes *"
            : outcome === "rejected"
            ? "Reason for Rejection *"
            : "Notes"}
          {needsNotes && " *"}
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          required={needsNotes}
          rows={4}
          className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
          placeholder={
            outcome === "revise_resubmit"
              ? "Describe the required changes in detail, including reference to specification sections and drawings..."
              : outcome === "rejected"
              ? "Explain why this submittal does not comply with the contract documents..."
              : outcome === "approved_as_noted"
              ? "Describe the notes / conditions of approval..."
              : "Additional review notes (optional)..."
          }
        />
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={!outcome || loading}
        className={clsx(
          "w-full py-3 rounded-lg font-semibold text-sm transition-colors",
          outcome && !loading
            ? "bg-[#334155] text-white hover:bg-slate-700"
            : "bg-slate-100 text-slate-400 cursor-not-allowed"
        )}
      >
        {loading
          ? "Submitting review..."
          : outcome
          ? `Submit Review: ${OUTCOMES.find((o) => o.value === outcome)?.label}`
          : "Select an outcome above"}
      </button>

      <p className="text-xs text-center text-slate-400">
        By submitting, you confirm this review has been performed in accordance with the contract documents.
      </p>
    </form>
  )
}
