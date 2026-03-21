import { notFound, redirect } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Navigation } from "@/components/Navigation"
import { StatusBadge } from "@/components/StatusBadge"
import { TypeBadge } from "@/components/TypeBadge"
import { CopyReviewLinkButton } from "@/components/CopyReviewLinkButton"
import { format, parseISO } from "date-fns"

interface Props {
  params: { id: string }
}

export default async function SubmittalDetailPage({ params }: Props) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: submittal } = await supabase
    .from("submittals")
    .select("*, projects!inner(id, name, user_id, architect_name, architect_firm)")
    .eq("id", params.id)
    .single()

  if (!submittal || submittal.projects?.user_id !== user.id) {
    notFound()
  }

  const project = submittal.projects

  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation user={user} />

      <main className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-sm text-slate-500 mb-4 flex items-center gap-1.5">
          <Link href="/dashboard" className="hover:text-slate-700">Dashboard</Link>
          <span>/</span>
          <Link href={`/projects/${project.id}`} className="hover:text-slate-700">
            {project.name}
          </Link>
          <span>/</span>
          <span>{submittal.submittal_number}</span>
        </div>

        {/* Main detail card */}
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

          <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-400">
            Created {format(parseISO(submittal.created_at), "MMMM d, yyyy")}
          </div>
        </div>

        {/* Review outcome */}
        {submittal.reviewed_at && (
          <div className="bg-white rounded-xl border border-slate-200 p-6 mb-4">
            <h2 className="font-semibold text-slate-800 mb-4">Review Outcome</h2>
            <div className="grid sm:grid-cols-2 gap-4 text-sm mb-4">
              <Field label="Reviewer">{submittal.reviewer_name || "—"}</Field>
              <Field label="Reviewed">
                {format(parseISO(submittal.reviewed_at), "MMMM d, yyyy 'at' h:mm a")}
              </Field>
            </div>
            {submittal.review_notes && (
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                  Notes / Required Changes
                </div>
                <div className="bg-slate-50 rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-700 whitespace-pre-wrap">
                  {submittal.review_notes}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Pending review notice */}
        {!submittal.reviewed_at && submittal.status !== "pending" && (
          <div className="bg-blue-50 rounded-xl border border-blue-200 p-4 mb-4 text-sm text-blue-700">
            Review pending — share the link below with the architect or engineer.
          </div>
        )}

        {/* Review link */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 mb-4">
          <h2 className="font-semibold text-slate-800 mb-2">Architect Review Link</h2>
          <p className="text-sm text-slate-500 mb-4">
            Send this link to {project.architect_name || "the architect"} at{" "}
            {project.architect_firm || "their firm"}. No login required.
          </p>
          <CopyReviewLinkButton token={submittal.review_token} />
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <Link
            href={`/projects/${project.id}`}
            className="flex-1 text-center border border-slate-300 text-slate-700 py-2.5 rounded-lg font-medium text-sm hover:bg-slate-50 transition-colors"
          >
            ← Back to project
          </Link>
          <Link
            href={`/review/${submittal.review_token}`}
            target="_blank"
            className="flex-1 text-center border border-indigo-300 text-indigo-700 py-2.5 rounded-lg font-medium text-sm hover:bg-indigo-50 transition-colors"
          >
            Preview review page ↗
          </Link>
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
