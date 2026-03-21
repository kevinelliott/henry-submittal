"use client"

import { useState } from "react"

export function CopyReviewLinkButton({ token }: { token: string }) {
  const [copied, setCopied] = useState(false)

  function handleCopy() {
    const url = `${window.location.origin}/review/${token}`
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    })
  }

  const reviewUrl = typeof window !== "undefined"
    ? `${window.location.origin}/review/${token}`
    : `/review/${token}`

  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600 font-mono truncate">
        /review/{token}
      </div>
      <button
        onClick={handleCopy}
        className="flex-shrink-0 inline-flex items-center gap-1.5 bg-[#4f46e5] text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors text-sm font-semibold"
      >
        {copied ? "✓ Copied!" : "Copy link"}
      </button>
    </div>
  )
}
