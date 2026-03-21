import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DEMO_SUBMITTALS, DEMO_PROJECT } from "@/lib/demo-data"
import { StatusBadge } from "@/components/StatusBadge"
import { TypeBadge } from "@/components/TypeBadge"
import { SUBMITTAL_TYPE_LABELS } from "@/lib/types"
import { format, parseISO } from "date-fns"
import { ReviewForm } from "./ReviewForm"
import type { Submittal } from "@/lib/types"

interface Props {
  params: { token: string }
}

export default async function ReviewPage({ params }: Props) {
  const { token } = params

  // Check demo data first
  const demoSubmittal = DEMO_SUBMITTALS.find((s) => s.review_token === token)

  let submittal: Submittal | null = null
  let projectName = ""
  let architectFirm = ""
  let isDemo = false

  if (demoSubmittal) {
    submittal = demoSubmittal
    projectName = DEMO_PROJECT.name
    architectFirm = DEMO_PROJECT.architect_firm || ""
    isDemo = true
  } else {
    const supabase = createClient()
    const { data } = await supabase
      .from("submittals")
      .select("*, projects!inner(name, architect_name, architect_firm)")
      .eq("review_token", token)
      .single()

    if (!data) notFound()

    submittal = data as Submittal
    projectName = data.projects?.name || ""
    architectFirm = data.projects?.architect_firm || ""
  }

  const alreadyReviewed = Boolean(submittal.reviewed_at)

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Professional header */}
      <header className="bg-[#334155] text-white">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded bg-[#4f46e5]">
                <svg className="h-4 w-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <div className="text-xs text-slate-400 font-medium uppercase tracking-wide">
                  henry submittal
                </div>
                <div className="font-semibold text-sm">Architect Review Portal</div>
              </div>
            </div>
            <div className="text-xs text-slate-400">Secure review link</div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 sm:px-6 py-8">
        {/* Project + submittal info */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm mb-6">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 rounded-t-xl">
            <div className="text-xs text-slate-500 font-semibold uppercase tracking-wide mb-0.5">
              Project
            </div>
            <div className="font-semibold text-slate-800">{projectName}</div>
            {architectFirm && (
              <div className="text-sm text-slate-500 mt-0.5">{architectFirm}</div>
            )}
          </div>

          <div className="px-6 py-5">
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="font-mono text-sm font-bold text-slate-500">
                    {submittal.submittal_number}
                  </span>
                  {submittal.revision > 0 && (
                    <span className="text-xs bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                      Revision {submittal.revision}
                    </span>
                  )}
                </div>
                <h1 className="text-xl font-bold text-[#334155]">{submittal.title}</h1>
              </div>
              {alreadyReviewed && <StatusBadge status={submittal.status} size="lg" />}
            </div>

            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <InfoField label="Submittal Type">
                <TypeBadge type={submittal.submittal_type} />
              </InfoField>
              {submittal.trade && (
                <InfoField label="Trade">{submittal.trade}</InfoField>
              )}
              {submittal.spec_section && (
                <InfoField label="Specification Section">{submittal.spec_section}</InfoField>
              )}
              <InfoField label="Revision Number">
                {submittal.revision === 0 ? "Initial Submission" : `Revision ${submittal.revision}`}
              </InfoField>
              {submittal.due_date && (
                <InfoField label="Review Due">
                  <span className={new Date(submittal.due_date) < new Date() && !alreadyReviewed ? "text-orange-600 font-semibold" : ""}>
                    {format(parseISO(submittal.due_date), "MMMM d, yyyy")}
                  </span>
                </InfoField>
              )}
              {submittal.required_on_site && (
                <InfoField label="Material Required On Site">
                  {format(parseISO(submittal.required_on_site), "MMMM d, yyyy")}
                </InfoField>
              )}
            </div>
          </div>
        </div>

        {/* Review section */}
        {alreadyReviewed ? (
          <ReviewComplete submittal={submittal} projectName={projectName} />
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 rounded-t-xl">
              <h2 className="font-semibold text-[#334155]">Record Review Decision</h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Select your review outcome below. Your decision will be recorded and the GC will be notified.
              </p>
            </div>
            <div className="px-6 py-6">
              <ReviewForm token={token} submittalTitle={submittal.title} projectName={projectName} isDemo={isDemo} />
            </div>
          </div>
        )}

        <div className="mt-8 text-center text-xs text-slate-400">
          This review link is unique to {submittal.submittal_number} — {submittal.title}.<br />
          Powered by henry submittal — Construction Document Management
        </div>
      </main>
    </div>
  )
}

function InfoField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">{label}</div>
      <div className="text-slate-800">{children}</div>
    </div>
  )
}

function ReviewComplete({ submittal, projectName }: { submittal: Submittal; projectName: string }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
      <div className="text-center py-4">
        <div className="text-4xl mb-3">
          {submittal.status === "approved" && "✅"}
          {submittal.status === "approved_as_noted" && "✅"}
          {submittal.status === "revise_resubmit" && "🔄"}
          {submittal.status === "rejected" && "❌"}
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-1">Review Submitted</h2>
        <p className="text-slate-500 text-sm mb-4">
          Review submitted for <strong>{submittal.title}</strong> — {projectName} has been notified.
        </p>
        <StatusBadge status={submittal.status} size="lg" />
        {submittal.reviewer_name && (
          <p className="text-sm text-slate-500 mt-3">
            Reviewed by {submittal.reviewer_name}
            {submittal.reviewed_at && (
              <> on {format(parseISO(submittal.reviewed_at), "MMMM d, yyyy")}</>
            )}
          </p>
        )}
      </div>
      {submittal.review_notes && (
        <div className="mt-4 pt-4 border-t border-slate-100">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
            Review Notes
          </div>
          <div className="bg-slate-50 rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-700 whitespace-pre-wrap">
            {submittal.review_notes}
          </div>
        </div>
      )}
    </div>
  )
}
