import { redirect } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Navigation } from "@/components/Navigation"
import { ProjectCard } from "@/components/ProjectCard"
import { NewProjectModal } from "./NewProjectModal"
import type { Project, Submittal } from "@/lib/types"

export default async function DashboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Fetch projects with submittals
  const { data: projects } = await supabase
    .from("projects")
    .select("*")
    .order("created_at", { ascending: false })

  const projectList: Project[] = projects || []

  // Fetch all submittals for this user's projects
  const projectIds = projectList.map((p) => p.id)
  let submittalsByProject: Record<string, Submittal[]> = {}

  if (projectIds.length > 0) {
    const { data: submittals } = await supabase
      .from("submittals")
      .select("*")
      .in("project_id", projectIds)
      .order("submittal_number", { ascending: true })

    if (submittals) {
      submittals.forEach((s: Submittal) => {
        if (!submittalsByProject[s.project_id]) submittalsByProject[s.project_id] = []
        submittalsByProject[s.project_id].push(s)
      })
    }
  }

  const totalSubmittals = Object.values(submittalsByProject).flat().length
  const blockedSubmittals = Object.values(submittalsByProject)
    .flat()
    .filter((s) => ["pending", "submitted", "under_review", "revise_resubmit"].includes(s.status)).length

  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation user={user} />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-[#334155]">Dashboard</h1>
            <p className="text-slate-500 text-sm mt-0.5">{user.email}</p>
          </div>
          <NewProjectModal />
        </div>

        {/* Stats bar */}
        {projectList.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            <StatCard label="Projects" value={projectList.length} />
            <StatCard label="Total Submittals" value={totalSubmittals} />
            <StatCard label="Pending Approval" value={blockedSubmittals} highlight={blockedSubmittals > 0} />
            <StatCard label="Approved" value={totalSubmittals - blockedSubmittals} />
          </div>
        )}

        {/* Projects grid */}
        {projectList.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projectList.map((project) => (
              <ProjectCard
                key={project.id}
                id={project.id}
                name={project.name}
                address={project.address}
                architectFirm={project.architect_firm}
                submittals={submittalsByProject[project.id] || []}
              />
            ))}
          </div>
        )}

        {/* Demo project link */}
        <div className="mt-8 rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center">
          <p className="text-slate-500 text-sm mb-3">
            Want to see how it works? Browse the demo project.
          </p>
          <Link
            href="/projects/demo"
            className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-800"
          >
            Lakeside Corporate Campus — Phase 2 →
          </Link>
        </div>
      </main>
    </div>
  )
}

function StatCard({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div className={`rounded-lg border p-4 ${highlight ? "bg-red-50 border-red-200" : "bg-white border-slate-200"}`}>
      <div className={`text-2xl font-bold ${highlight ? "text-red-700" : "text-slate-900"}`}>{value}</div>
      <div className={`text-sm mt-0.5 ${highlight ? "text-red-600" : "text-slate-500"}`}>{label}</div>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="rounded-xl border-2 border-dashed border-slate-300 bg-white p-12 text-center">
      <div className="mx-auto w-12 h-12 rounded-lg bg-indigo-50 flex items-center justify-center mb-4">
        <svg className="h-6 w-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      </div>
      <h3 className="font-semibold text-slate-900 mb-2">No projects yet</h3>
      <p className="text-slate-500 text-sm max-w-sm mx-auto mb-6">
        Create your first project to start tracking submittals through the architect review cycle.
      </p>
      <Link
        href="/projects/demo"
        className="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
      >
        See a demo project first →
      </Link>
    </div>
  )
}
