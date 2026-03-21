import { clsx } from "clsx"
import type { SubmittalType } from "@/lib/types"
import { SUBMITTAL_TYPE_LABELS } from "@/lib/types"

const typeStyles: Record<SubmittalType, string> = {
  shop_drawings: "bg-slate-100 text-slate-700",
  product_data: "bg-violet-100 text-violet-700",
  sample: "bg-amber-100 text-amber-700",
  mock_up: "bg-cyan-100 text-cyan-700",
  test_report: "bg-teal-100 text-teal-700",
  warranty: "bg-purple-100 text-purple-700",
  om_manual: "bg-pink-100 text-pink-700",
  certificate: "bg-emerald-100 text-emerald-700",
}

interface TypeBadgeProps {
  type: SubmittalType
  size?: "sm" | "md"
}

export function TypeBadge({ type, size = "md" }: TypeBadgeProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded font-medium",
        typeStyles[type],
        {
          "px-1.5 py-0.5 text-xs": size === "sm",
          "px-2 py-0.5 text-xs": size === "md",
        }
      )}
    >
      {SUBMITTAL_TYPE_LABELS[type]}
    </span>
  )
}
