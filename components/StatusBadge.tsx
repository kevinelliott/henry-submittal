import { clsx } from "clsx"
import type { SubmittalStatus } from "@/lib/types"
import { SUBMITTAL_STATUS_LABELS } from "@/lib/types"

const statusStyles: Record<SubmittalStatus, string> = {
  pending: "bg-gray-100 text-gray-700 border-gray-200",
  submitted: "bg-blue-50 text-blue-700 border-blue-200",
  under_review: "bg-blue-100 text-blue-800 border-blue-300",
  approved: "bg-green-100 text-green-800 border-green-300",
  approved_as_noted: "bg-lime-100 text-lime-800 border-lime-300",
  revise_resubmit: "bg-orange-100 text-orange-800 border-orange-300",
  rejected: "bg-red-100 text-red-800 border-red-300",
}

const statusIcons: Record<SubmittalStatus, string> = {
  pending: "○",
  submitted: "→",
  under_review: "◎",
  approved: "✓",
  approved_as_noted: "✓",
  revise_resubmit: "↺",
  rejected: "✗",
}

interface StatusBadgeProps {
  status: SubmittalStatus
  size?: "sm" | "md" | "lg"
}

export function StatusBadge({ status, size = "md" }: StatusBadgeProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 rounded border font-medium",
        statusStyles[status],
        {
          "px-1.5 py-0.5 text-xs": size === "sm",
          "px-2 py-0.5 text-xs": size === "md",
          "px-3 py-1 text-sm": size === "lg",
        }
      )}
    >
      <span>{statusIcons[status]}</span>
      {SUBMITTAL_STATUS_LABELS[status]}
    </span>
  )
}
