"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"

interface StartCheckoutButtonClientProps {
  plan: string
  label: string
}

export function StartCheckoutButtonClient({ plan, label }: StartCheckoutButtonClientProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleClick() {
    setLoading(true)
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      })
      const data = await res.json()
      if (data.demoMode) {
        // No Stripe key — show pricing page with toast
        router.push("/pricing?demo=1")
      } else if (data.url) {
        window.location.href = data.url
      }
    } catch {
      router.push("/pricing?demo=1")
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {typeof window !== "undefined" && new URLSearchParams(window.location.search).get("demo") === "1" && (
        <div className="mb-3 rounded bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-700">
          Demo mode — Stripe not configured
        </div>
      )}
      <button
        onClick={handleClick}
        disabled={loading}
        className="block w-full text-center bg-[#4f46e5] text-white py-2.5 rounded-lg font-semibold text-sm hover:bg-indigo-700 transition-colors disabled:opacity-60"
      >
        {loading ? "Loading..." : label}
      </button>
    </>
  )
}
