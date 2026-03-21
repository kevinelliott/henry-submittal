import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export default async function LandingPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    redirect("/dashboard")
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <header className="border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-14 items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded bg-[#4f46e5]">
                <svg className="h-4 w-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <span className="font-semibold text-[#334155]">henry</span>
              <span className="text-xs text-slate-400 font-medium tracking-wide uppercase">Submittal</span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/pricing" className="text-sm text-slate-600 hover:text-slate-900">Pricing</Link>
              <Link href="/projects/demo" className="text-sm text-slate-600 hover:text-slate-900">Demo</Link>
              <Link href="/auth/login" className="text-sm bg-[#4f46e5] text-white px-4 py-1.5 rounded hover:bg-indigo-700 transition-colors font-medium">
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-20 px-4 text-center">
        <div className="mx-auto max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-xs font-medium text-indigo-700 mb-6">
            Construction Submittal Tracking
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-[#334155] leading-tight mb-6">
            Your steel can&apos;t be fabricated until the shop drawings are{" "}
            <span className="text-[#4f46e5]">approved.</span>
          </h1>
          <p className="text-lg text-slate-600 mb-4 max-w-2xl mx-auto">
            Where&apos;s yours sitting right now?
          </p>
          <p className="text-slate-500 mb-10 max-w-xl mx-auto">
            henry submittal tracks shop drawings, product data, samples, and mock-ups through the architect/engineer review cycle — so procurement and installation are never blocked by a forgotten inbox.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/auth/login"
              className="inline-flex items-center justify-center gap-2 bg-[#4f46e5] text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors font-semibold text-sm"
            >
              Start tracking submittals →
            </Link>
            <Link
              href="/projects/demo"
              className="inline-flex items-center justify-center gap-2 border border-slate-300 text-slate-700 px-6 py-3 rounded-lg hover:border-slate-400 hover:bg-slate-50 transition-colors font-semibold text-sm"
            >
              View live demo
            </Link>
          </div>
        </div>
      </section>

      {/* Submittal types */}
      <section className="py-16 bg-slate-50 px-4">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-sm font-semibold text-slate-500 uppercase tracking-wide mb-8">
            All submittal types covered
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Shop Drawings", icon: "📐", desc: "Fabrication & coordination drawings" },
              { label: "Product Data", icon: "📋", desc: "Cut sheets & specifications" },
              { label: "Samples", icon: "🪨", desc: "Material and finish samples" },
              { label: "Mock-Ups", icon: "🏗", desc: "Full-scale assembly mockups" },
              { label: "Test Reports", icon: "🧪", desc: "Performance test documentation" },
              { label: "Warranties", icon: "🛡", desc: "Manufacturer warranties" },
              { label: "O&M Manuals", icon: "📘", desc: "Operations & maintenance docs" },
              { label: "Certificates", icon: "🏅", desc: "Welder and installer certs" },
            ].map((item) => (
              <div key={item.label} className="rounded-lg bg-white border border-slate-200 p-4">
                <div className="text-2xl mb-2">{item.icon}</div>
                <div className="font-semibold text-slate-800 text-sm">{item.label}</div>
                <div className="text-xs text-slate-500 mt-0.5">{item.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Review outcomes */}
      <section className="py-16 px-4">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-center text-2xl font-bold text-[#334155] mb-3">
            Streamlined architect review
          </h2>
          <p className="text-center text-slate-500 mb-10">
            Send architects a direct review link — no login required. They record their decision, you get notified.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Approved", color: "bg-green-50 border-green-200 text-green-800", icon: "✅" },
              { label: "Approved as Noted", color: "bg-lime-50 border-lime-200 text-lime-800", icon: "✅" },
              { label: "Revise & Resubmit", color: "bg-orange-50 border-orange-200 text-orange-800", icon: "🔄" },
              { label: "Rejected", color: "bg-red-50 border-red-200 text-red-800", icon: "❌" },
            ].map((outcome) => (
              <div key={outcome.label} className={`rounded-lg border p-4 text-center ${outcome.color}`}>
                <div className="text-2xl mb-2">{outcome.icon}</div>
                <div className="font-semibold text-sm">{outcome.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gatekeeper callout */}
      <section className="py-16 bg-slate-900 px-4">
        <div className="mx-auto max-w-3xl text-center">
          <div className="rounded-lg bg-red-900/30 border border-red-500/30 px-6 py-4 text-red-300 font-mono text-sm mb-8 max-w-xl mx-auto">
            🔴 7 submittals pending approval — procurement and installation BLOCKED
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">
            The Gatekeeper — always visible
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto">
            Every project page shows exactly what&apos;s blocking procurement. No more digging through email threads to find out why the curtain wall is 6 weeks late.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 text-center">
        <div className="mx-auto max-w-xl">
          <h2 className="text-2xl font-bold text-[#334155] mb-4">
            Start tracking today
          </h2>
          <p className="text-slate-500 mb-8">Free for up to 2 projects and 30 submittals. No credit card required.</p>
          <Link
            href="/auth/login"
            className="inline-flex items-center gap-2 bg-[#4f46e5] text-white px-8 py-3 rounded-lg hover:bg-indigo-700 transition-colors font-semibold"
          >
            Get started free →
          </Link>
        </div>
      </section>

      <footer className="border-t border-slate-200 py-8 px-4 text-center text-sm text-slate-400">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="flex h-5 w-5 items-center justify-center rounded bg-[#4f46e5]">
            <svg className="h-3 w-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <span className="font-medium text-slate-600">henry submittal</span>
        </div>
        <p>Construction submittal tracking &amp; architect review</p>
      </footer>
    </div>
  )
}
