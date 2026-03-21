"use client"

import Link from "next/link"
import { useState } from "react"
import { clsx } from "clsx"
import type { Submittal, SubmittalType, SubmittalStatus } from "@/lib/types"
import { SUBMITTAL_TYPE_LABELS, SUBMITTAL_STATUS_LABELS } from "@/lib/types"
import { StatusBadge } from "./StatusBadge"
import { TypeBadge } from "./TypeBadge"
import { format, isAfter, parseISO } from "date-fns"

interface SubmittalTableProps {
  submittals: Submittal[]
  projectId: string
  isDemo?: boolean
}

function isOverdue(s: Submittal): boolean {
  if (!s.due_date) return false
  if (s.status === "approved" || s.status === "approved_as_noted") return false
  return isAfter(new Date(), parseISO(s.due_date))
}

export function SubmittalTable({ submittals, projectId, isDemo }: SubmittalTableProps) {
  const [filterType, setFilterType] = useState<SubmittalType | "">("")
  const [filterStatus, setFilterStatus] = useState<SubmittalStatus | "">("")
  const [filterTrade, setFilterTrade] = useState("")

  const types = Array.from(new Set(submittals.map((s) => s.submittal_type))) as SubmittalType[]
  const statuses = Array.from(new Set(submittals.map((s) => s.status))) as SubmittalStatus[]
  const trades = Array.from(new Set(submittals.map((s) => s.trade).filter(Boolean))) as string[]

  const filtered = submittals.filter((s) => {
    if (filterType && s.submittal_type !== filterType) return false
    if (filterStatus && s.status !== filterStatus) return false
    if (filterTrade && s.trade !== filterTrade) return false
    return true
  })

  return (
    <div>
      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-4">
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as SubmittalType | "")}
          className="text-sm border border-slate-200 rounded px-2.5 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">All Types</option>
          {types.map((t) => (
            <option key={t} value={t}>
              {SUBMITTAL_TYPE_LABELS[t]}
            </option>
          ))}
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as SubmittalStatus | "")}
          className="text-sm border border-slate-200 rounded px-2.5 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">All Statuses</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {SUBMITTAL_STATUS_LABELS[s]}
            </option>
          ))}
        </select>
        <select
          value={filterTrade}
          onChange={(e) => setFilterTrade(e.target.value)}
          className="text-sm border border-slate-200 rounded px-2.5 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">All Trades</option>
          {trades.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        {(filterType || filterStatus || filterTrade) && (
          <button
            onClick={() => { setFilterType(""); setFilterStatus(""); setFilterTrade("") }}
            className="text-sm text-slate-500 hover:text-slate-700 px-2.5 py-1.5 hover:bg-slate-100 rounded transition-colors"
          >
            Clear filters
          </button>
        )}
        <div className="ml-auto text-sm text-slate-500 py-1.5">
          {filtered.length} of {submittals.length}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="px-3 py-2.5 text-left font-semibold text-slate-600 whitespace-nowrap">#</th>
              <th className="px-3 py-2.5 text-left font-semibold text-slate-600">Title</th>
              <th className="px-3 py-2.5 text-left font-semibold text-slate-600 whitespace-nowrap">Type</th>
              <th className="px-3 py-2.5 text-left font-semibold text-slate-600 whitespace-nowrap hidden md:table-cell">Spec Section</th>
              <th className="px-3 py-2.5 text-left font-semibold text-slate-600 whitespace-nowrap hidden lg:table-cell">Trade</th>
              <th className="px-3 py-2.5 text-center font-semibold text-slate-600 whitespace-nowrap">Rev</th>
              <th className="px-3 py-2.5 text-left font-semibold text-slate-600">Status</th>
              <th className="px-3 py-2.5 text-left font-semibold text-slate-600 whitespace-nowrap hidden xl:table-cell">Due Date</th>
              <th className="px-3 py-2.5 text-left font-semibold text-slate-600 whitespace-nowrap hidden xl:table-cell">On Site</th>
              <th className="px-3 py-2.5 text-left font-semibold text-slate-600 whitespace-nowrap">Review Link</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 && (
              <tr>
                <td colSpan={10} className="px-3 py-8 text-center text-slate-400">
                  No submittals match the current filters.
                </td>
              </tr>
            )}
            {filtered.map((s) => {
              const overdue = isOverdue(s)
              const href = isDemo ? `/projects/demo/submittals/${s.id}` : `/submittals/${s.id}`
              return (
                <tr
                  key={s.id}
                  className={clsx(
                    "hover:bg-slate-50 transition-colors",
                    overdue && "bg-orange-50/40"
                  )}
                >
                  <td className="px-3 py-2.5">
                    <Link href={href} className="font-mono font-medium text-indigo-600 hover:text-indigo-800 whitespace-nowrap text-xs">
                      {s.submittal_number}
                    </Link>
                  </td>
                  <td className="px-3 py-2.5 max-w-xs">
                    <Link href={href} className="text-slate-900 hover:text-indigo-600 line-clamp-1 font-medium">
                      {s.title}
                    </Link>
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    <TypeBadge type={s.submittal_type} size="sm" />
                  </td>
                  <td className="px-3 py-2.5 text-slate-500 text-xs hidden md:table-cell max-w-[180px]">
                    <span className="line-clamp-1">{s.spec_section || "—"}</span>
                  </td>
                  <td className="px-3 py-2.5 text-slate-500 hidden lg:table-cell whitespace-nowrap text-xs">
                    {s.trade || "—"}
                  </td>
                  <td className="px-3 py-2.5 text-center font-mono text-slate-600 text-xs">
                    {s.revision}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    <StatusBadge status={s.status} size="sm" />
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap hidden xl:table-cell">
                    {s.due_date ? (
                      <span className={clsx("text-xs", overdue ? "text-orange-600 font-semibold" : "text-slate-500")}>
                        {overdue && "⚠ "}
                        {format(parseISO(s.due_date), "MMM d, yyyy")}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-300">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap hidden xl:table-cell">
                    {s.required_on_site ? (
                      <span className="text-xs text-slate-500">
                        {format(parseISO(s.required_on_site), "MMM d, yyyy")}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-300">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    <CopyReviewLink token={s.review_token} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function CopyReviewLink({ token }: { token: string }) {
  const [copied, setCopied] = useState(false)

  function handleCopy() {
    const url = `${window.location.origin}/review/${token}`
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <button
      onClick={handleCopy}
      className="text-xs text-indigo-500 hover:text-indigo-700 font-medium hover:underline transition-colors"
    >
      {copied ? "Copied!" : "Copy link"}
    </button>
  )
}
