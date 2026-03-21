import { notFound, redirect } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Navigation } from "@/components/Navigation"
import { SubmittalTable } from "@/components/SubmittalTable"
import type { Submittal } from "@/lib/types"

interface Props {
  params: { id: string }
}

export default async function ProjectPage({ params }: Props) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: project } = await supabase
    .from("projects")
    .select("*")
    .eq("id", params.id)
    .eq("user_id", user.id)
    .single()

  if (!project) notFound()

  const { data: submittals } = await supabase
    .from("submittals")
    .select("*")
    .eq("project_id", params.id)
    .order("submittal_number", { ascending: true })

  const allSubmittals: Submittal[] = submittals || []

  const pendingCount = allSubmittals.filter((s) =>
    ["pending", "submitted", "under_review", "revise_resubmit"].includes(s.status)
  ).length
  const reviseCount = allSubmittals.filter((s) => s.status === "revise_resubmit").length
  const approvedCount = allSubmittals.filter((s) =>
    ["approved", "approved_as_noted"].includes(s.status)
  ).length
  const underReviewCount = allSubmittals.filter((s) => s.status === "under_review").length
  const overdueCount = allSubmittals.filter((s) => {
    if (!s.due_date) return false
    if (["approved", "approved_as_noted"].includes(s.status)) return false
    return new Date(s.due_date) < new Date()
  }).length

  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation user={user} />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Project header */}
        <div className="mb-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
                <Link href="/dashboard" className="hover:text-slate-700">
                  Dashboard
                </Link>
                <span>/</span>
                <span className="text-slate-700">{project.name}</span>
              </div>
              <h1 className="text-2xl font-bold text-[#334155]">{project.name}</h1>
              <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-sm text-slate-500">
                {project.address && <span>{project.address}</span>}
                {project.architect_firm && (
                  <span>
                    Architect: {project.architect_name} · {project.architect_firm}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* GATEKEEPER BANNER */}
        {pendingCount > 0 && (
          <div className="mb-6 rounded-lg bg-red-50 border border-red-300 p-4">
            <div className="flex items-start gap-3">
              <span className="text-red-500 text-xl leading-none mt-0.5">🔴</span>
              <div>
                <p className="font-bold text-red-800 text-sm">
                  {pendingCount} submittal{pendingCount !== 1 ? "s" : ""} pending approval —{" "}
                  procurement and installation BLOCKED
                </p>
                {reviseCount > 0 && (
                  <p className="text-orange-700 text-sm mt-1 font-medium">
                    ↺ {reviseCount} &quot;Revise &amp; Resubmit&quot; — immediate action required
                  </p>
                )}
                {overdueCount > 0 && (
                  <p className="text-orange-700 text-sm mt-0.5">
                    ⚠ {overdueCount} overdue submittal{overdueCount !== 1 ? "s" : ""}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Pipeline summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <PipelineCard
            label="Pending"
            count={allSubmittals.filter((s) => ["pending", "submitted"].includes(s.status)).length}
            color="gray"
          />
          <PipelineCard label="Under Review" count={underReviewCount} color="blue" />
          <PipelineCard label="Action Required" count={reviseCount} color="orange" />
          <PipelineCard label="Approved" count={approvedCount} color="green" />
        </div>

        {/* Submittal log */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-[#334155] text-lg">Submittal Log</h2>
            <Link
              href={`/projects/${params.id}/new`}
              className="inline-flex items-center gap-1.5 bg-[#4f46e5] text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors font-semibold text-sm"
            >
              + New Submittal
            </Link>
          </div>
          {allSubmittals.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <p className="text-slate-500 font-medium mb-1">No submittals yet</p>
              <p className="text-sm">Add your first submittal to start tracking the review cycle.</p>
            </div>
          ) : (
            <SubmittalTable submittals={allSubmittals} projectId={params.id} />
          )}
        </div>
      </main>
    </div>
  )
}

function PipelineCard({
  label,
  count,
  color,
}: {
  label: string
  count: number
  color: "gray" | "blue" | "orange" | "green"
}) {
  const styles = {
    gray: "bg-gray-50 border-gray-200 text-gray-700",
    blue: "bg-blue-50 border-blue-200 text-blue-700",
    orange: "bg-orange-50 border-orange-200 text-orange-700",
    green: "bg-green-50 border-green-200 text-green-700",
  }
  const countStyles = {
    gray: "text-gray-800",
    blue: "text-blue-800",
    orange: "text-orange-800",
    green: "text-green-800",
  }
  return (
    <div className={`rounded-lg border p-3 ${styles[color]}`}>
      <div className={`text-2xl font-bold ${countStyles[color]}`}>{count}</div>
      <div className="text-xs font-medium mt-0.5">{label}</div>
    </div>
  )
}
