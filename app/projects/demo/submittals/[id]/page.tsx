import { notFound } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Navigation } from "@/components/Navigation"
import { StatusBadge } from "@/components/StatusBadge"
import { TypeBadge } from "@/components/TypeBadge"
import { DEMO_PROJECT, DEMO_SUBMITTALS } from "@/lib/demo-data"
import { format, parseISO } from "date-fns"
import { CopyReviewLinkButton } from "@/components/CopyReviewLinkButton"

interface Props {
  params: { id: string }
}

export default async function DemoSubmittalDetailPage({ params }: Props) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const submittal = DEMO_SUBMITTALS.find((s) => s.id === params.id)
  if (!submittal) notFound()

  const project = DEMO_PROJECT

  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation user={user} />

      <div className="bg-[#4f46e5] text-white text-center py-2 text-sm font-medium">
        Demo Project —{" "}
        <Link href="/auth/login" className="underline hover:no-underline">
          Sign up free
        </Link>{" "}
        to create your own.
      </div>

      <main className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-sm text-slate-500 mb-4 flex items-center gap-1.5">
          <Link href="/projects/demo" className="hover:text-slate-700">
            {project.name}
          </Link>
          <span>/</span>
          <span>{submittal.submittal_number}</span>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 mb-4">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="font-mono text-sm font-bold text-slate-500">
                  {submittal.submittal_number}
                </span>
                {submittal.revision > 0 && (
                  <span className="text-xs bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                    Rev {submittal.revision}
                  </span>
                )}
              </div>
              <h1 className="text-xl font-bold text-[#334155]">{submittal.title}</h1>
            </div>
            <StatusBadge status={submittal.status} size="lg" />
          </div>

          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <Field label="Type">
              <TypeBadge type={submittal.submittal_type} />
            </Field>
            <Field label="Trade">{submittal.trade || "—"}</Field>
            <Field label="Spec Section">{submittal.spec_section || "—"}</Field>
            <Field label="Revision">Rev {submittal.revision}</Field>
            {submittal.due_date && (
              <Field label="Due Date">
                {format(parseISO(submittal.due_date), "MMMM d, yyyy")}
              </Field>
            )}
            {submittal.required_on_site && (
              <Field label="Required On Site">
                {format(parseISO(submittal.required_on_site), "MMMM d, yyyy")}
              </Field>
            )}
          </div>
        </div>

        {/* Review outcome */}
        {submittal.reviewed_at && (
          <div className="bg-white rounded-xl border border-slate-200 p-6 mb-4">
            <h2 className="font-semibold text-slate-800 mb-4">Review Outcome</h2>
            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <Field label="Reviewer">{submittal.reviewer_name || "—"}</Field>
              <Field label="Reviewed">
                {format(parseISO(submittal.reviewed_at), "MMMM d, yyyy")}
              </Field>
            </div>
            {submittal.review_notes && (
              <div className="mt-4">
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                  Review Notes
                </div>
                <div className="bg-slate-50 rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-700 whitespace-pre-wrap">
                  {submittal.review_notes}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Review link */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-800 mb-2">Architect Review Link</h2>
          <p className="text-sm text-slate-500 mb-4">
            Share this link with the architect or engineer to collect their review.
          </p>
          <CopyReviewLinkButton token={submittal.review_token} />
        </div>
      </main>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">{label}</div>
      <div className="text-slate-800">{children}</div>
    </div>
  )
}
