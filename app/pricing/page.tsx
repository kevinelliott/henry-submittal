import Link from "next/link"
import { Navigation } from "@/components/Navigation"
import { createClient } from "@/lib/supabase/server"

export default async function PricingPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation user={user} />

      <main className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-[#334155] mb-3">Simple, transparent pricing</h1>
          <p className="text-slate-500 text-lg">
            Track every submittal from submission to approval — no surprises.
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-6">
          {/* Starter */}
          <div className="rounded-xl border border-slate-200 bg-white p-8">
            <div className="mb-6">
              <h2 className="font-semibold text-slate-900 text-lg mb-1">Starter</h2>
              <p className="text-slate-500 text-sm mb-4">For small GCs getting started</p>
              <div className="flex items-end gap-1">
                <span className="text-4xl font-bold text-slate-900">$0</span>
                <span className="text-slate-500 mb-1">/month</span>
              </div>
            </div>
            <ul className="space-y-3 mb-8 text-sm">
              {[
                "2 active projects",
                "30 submittals total",
                "Architect review links",
                "All submittal types",
                "Status tracking",
                "Email support",
              ].map((f) => (
                <li key={f} className="flex items-center gap-2 text-slate-600">
                  <span className="text-green-500">✓</span> {f}
                </li>
              ))}
            </ul>
            <Link
              href="/auth/login"
              className="block w-full text-center border border-slate-300 text-slate-700 py-2.5 rounded-lg font-semibold text-sm hover:bg-slate-50 transition-colors"
            >
              Get started free
            </Link>
          </div>

          {/* Pro */}
          <div className="rounded-xl border-2 border-[#4f46e5] bg-white p-8 relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              <span className="bg-[#4f46e5] text-white text-xs font-semibold px-3 py-1 rounded-full">
                Most popular
              </span>
            </div>
            <div className="mb-6">
              <h2 className="font-semibold text-slate-900 text-lg mb-1">Pro</h2>
              <p className="text-slate-500 text-sm mb-4">For active GCs managing multiple projects</p>
              <div className="flex items-end gap-1">
                <span className="text-4xl font-bold text-slate-900">$49</span>
                <span className="text-slate-500 mb-1">/month</span>
              </div>
            </div>
            <ul className="space-y-3 mb-8 text-sm">
              {[
                "Unlimited projects",
                "Unlimited submittals",
                "Overdue alerts & reminders",
                "Revision history tracking",
                "PDF log export",
                "Priority support",
              ].map((f) => (
                <li key={f} className="flex items-center gap-2 text-slate-600">
                  <span className="text-green-500">✓</span> {f}
                </li>
              ))}
            </ul>
            <StartCheckoutButton plan="pro" label="Start Pro trial" />
          </div>

          {/* Enterprise */}
          <div className="rounded-xl border border-slate-200 bg-white p-8">
            <div className="mb-6">
              <h2 className="font-semibold text-slate-900 text-lg mb-1">Enterprise</h2>
              <p className="text-slate-500 text-sm mb-4">For large GCs and construction managers</p>
              <div className="flex items-end gap-1">
                <span className="text-4xl font-bold text-slate-900">$129</span>
                <span className="text-slate-500 mb-1">/month</span>
              </div>
            </div>
            <ul className="space-y-3 mb-8 text-sm">
              {[
                "Everything in Pro",
                "Multi-user / team access",
                "REST API access",
                "Procore integration badge",
                "Autodesk integration badge",
                "Dedicated account manager",
              ].map((f) => (
                <li key={f} className="flex items-center gap-2 text-slate-600">
                  <span className="text-green-500">✓</span> {f}
                </li>
              ))}
            </ul>
            <StartCheckoutButton plan="enterprise" label="Contact sales" />
          </div>
        </div>

        {/* FAQ */}
        <div className="mt-16 grid sm:grid-cols-2 gap-6">
          <div>
            <h3 className="font-semibold text-slate-900 mb-2">What counts as a submittal?</h3>
            <p className="text-sm text-slate-500">
              Any document sent to the architect or engineer for review — shop drawings, product data sheets, samples, mock-ups, test reports, warranties, O&amp;M manuals, and certificates.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 mb-2">Do architects need an account?</h3>
            <p className="text-sm text-slate-500">
              No. You send them a direct review link. They open it, record their decision and notes, and submit — no login required.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 mb-2">What happens when a submittal is rejected?</h3>
            <p className="text-sm text-slate-500">
              The status updates to &quot;Revise &amp; Resubmit&quot; with the architect&apos;s notes. You create a new revision submittal (Rev 1, Rev 2...) and send a new review link.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 mb-2">Can I cancel anytime?</h3>
            <p className="text-sm text-slate-500">
              Yes. Cancel anytime from your account settings. You&apos;ll retain access through the end of your billing period.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}

function StartCheckoutButton({ plan, label }: { plan: string; label: string }) {
  return <StartCheckoutButtonClient plan={plan} label={label} />
}

import { StartCheckoutButtonClient } from "./StartCheckoutButtonClient"
