"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { SUBMITTAL_TYPE_LABELS, TRADES } from "@/lib/types"
import type { SubmittalType } from "@/lib/types"

interface Props {
  projectId: string
  suggestedNumber: string
}

export function NewSubmittalForm({ projectId, suggestedNumber }: Props) {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const [form, setForm] = useState({
    submittal_number: suggestedNumber,
    title: "",
    submittal_type: "shop_drawings" as SubmittalType,
    spec_section: "",
    trade: "",
    revision: 0,
    due_date: "",
    required_on_site: "",
  })

  function update(field: string, value: string | number) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")

    const { error } = await supabase.from("submittals").insert({
      project_id: projectId,
      submittal_number: form.submittal_number.trim(),
      title: form.title.trim(),
      submittal_type: form.submittal_type,
      spec_section: form.spec_section.trim() || null,
      trade: form.trade.trim() || null,
      revision: form.revision,
      status: "pending",
      due_date: form.due_date || null,
      required_on_site: form.required_on_site || null,
    })

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      router.push(`/projects/${projectId}`)
      router.refresh()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="rounded bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Submittal Number *
          </label>
          <input
            type="text"
            required
            value={form.submittal_number}
            onChange={(e) => update("submittal_number", e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="SUB-001"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Revision
          </label>
          <input
            type="number"
            min={0}
            value={form.revision}
            onChange={(e) => update("revision", parseInt(e.target.value))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Title *
        </label>
        <input
          type="text"
          required
          value={form.title}
          onChange={(e) => update("title", e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          placeholder="Structural Steel Framing — Shop Drawings"
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Submittal Type *
          </label>
          <select
            required
            value={form.submittal_type}
            onChange={(e) => update("submittal_type", e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          >
            {(Object.keys(SUBMITTAL_TYPE_LABELS) as SubmittalType[]).map((t) => (
              <option key={t} value={t}>
                {SUBMITTAL_TYPE_LABELS[t]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Trade
          </label>
          <select
            value={form.trade}
            onChange={(e) => update("trade", e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          >
            <option value="">Select trade...</option>
            {TRADES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Spec Section
        </label>
        <input
          type="text"
          value={form.spec_section}
          onChange={(e) => update("spec_section", e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          placeholder="05 12 00 Structural Steel Framing"
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Review Due Date
          </label>
          <input
            type="date"
            value={form.due_date}
            onChange={(e) => update("due_date", e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Required On Site
          </label>
          <input
            type="date"
            value={form.required_on_site}
            onChange={(e) => update("required_on_site", e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex-1 border border-slate-300 text-slate-700 py-2.5 rounded-lg font-medium text-sm hover:bg-slate-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-[#4f46e5] text-white py-2.5 rounded-lg font-semibold text-sm hover:bg-indigo-700 transition-colors disabled:opacity-60"
        >
          {loading ? "Creating..." : "Create Submittal"}
        </button>
      </div>
    </form>
  )
}
