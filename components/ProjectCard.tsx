import Link from "next/link"
import type { Submittal } from "@/lib/types"
import { StatusBadge } from "./StatusBadge"

interface ProjectCardProps {
  id: string
  name: string
  address?: string | null
  architectFirm?: string | null
  submittals: Submittal[]
}

function countByStatus(submittals: Submittal[]) {
  return {
    pending: submittals.filter((s) => s.status === "pending" || s.status === "submitted").length,
    under_review: submittals.filter((s) => s.status === "under_review").length,
    action_required: submittals.filter((s) => s.status === "revise_resubmit" || s.status === "rejected").length,
    approved: submittals.filter((s) => s.status === "approved" || s.status === "approved_as_noted").length,
  }
}

function isOverdue(s: Submittal): boolean {
  if (!s.due_date) return false
  if (s.status === "approved" || s.status === "approved_as_noted") return false
  return new Date(s.due_date) < new Date()
}

export function ProjectCard({ id, name, address, architectFirm, submittals }: ProjectCardProps) {
  const counts = countByStatus(submittals)
  const overdueCount = submittals.filter(isOverdue).length
  const hasWarning = overdueCount > 0 || counts.action_required > 0
  const blockedCount = counts.pending + counts.under_review + counts.action_required

  return (
    <Link
      href={`/projects/${id}`}
      className="block rounded-lg border border-slate-200 bg-white p-5 hover:border-indigo-300 hover:shadow-sm transition-all"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0">
          <h3 className="font-semibold text-slate-900 truncate">{name}</h3>
          {address && <p className="text-sm text-slate-500 truncate mt-0.5">{address}</p>}
          {architectFirm && <p className="text-xs text-slate-400 mt-0.5">{architectFirm}</p>}
        </div>
        {hasWarning && (
          <span className="flex-shrink-0 inline-flex items-center gap-1 rounded-full bg-red-50 border border-red-200 px-2 py-0.5 text-xs font-medium text-red-700">
            ⚠ Action needed
          </span>
        )}
      </div>

      {blockedCount > 0 && (
        <div className="mb-3 rounded bg-red-50 border border-red-200 px-3 py-1.5 text-xs text-red-700 font-medium">
          🔴 {blockedCount} submittal{blockedCount !== 1 ? "s" : ""} pending approval — BLOCKED
        </div>
      )}

      <div className="grid grid-cols-4 gap-2 text-center">
        <div className="rounded bg-gray-50 px-2 py-2">
          <div className="text-lg font-bold text-gray-700">{counts.pending}</div>
          <div className="text-xs text-gray-500">Pending</div>
        </div>
        <div className="rounded bg-blue-50 px-2 py-2">
          <div className="text-lg font-bold text-blue-700">{counts.under_review}</div>
          <div className="text-xs text-blue-600">In Review</div>
        </div>
        <div className="rounded bg-orange-50 px-2 py-2">
          <div className="text-lg font-bold text-orange-700">{counts.action_required}</div>
          <div className="text-xs text-orange-600">Action Req.</div>
        </div>
        <div className="rounded bg-green-50 px-2 py-2">
          <div className="text-lg font-bold text-green-700">{counts.approved}</div>
          <div className="text-xs text-green-600">Approved</div>
        </div>
      </div>

      {overdueCount > 0 && (
        <div className="mt-2 text-xs text-orange-600 font-medium">
          {overdueCount} overdue submittal{overdueCount !== 1 ? "s" : ""}
        </div>
      )}

      <div className="mt-3 text-xs text-slate-400">
        {submittals.length} total submittal{submittals.length !== 1 ? "s" : ""}
      </div>
    </Link>
  )
}
