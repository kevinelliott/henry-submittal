"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { clsx } from "clsx"

interface NavigationProps {
  user?: { email?: string } | null
}

export function Navigation({ user }: NavigationProps) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push("/")
    router.refresh()
  }

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-14 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href={user ? "/dashboard" : "/"} className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded bg-[#4f46e5]">
                <svg className="h-4 w-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <span className="font-semibold text-[#334155]">henry</span>
              <span className="text-xs text-slate-400 font-medium tracking-wide uppercase">Submittal</span>
            </Link>
            {user && (
              <nav className="hidden sm:flex items-center gap-1">
                <Link
                  href="/dashboard"
                  className={clsx(
                    "px-3 py-1.5 rounded text-sm font-medium transition-colors",
                    pathname === "/dashboard"
                      ? "bg-slate-100 text-slate-900"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                  )}
                >
                  Dashboard
                </Link>
                <Link
                  href="/projects/demo"
                  className={clsx(
                    "px-3 py-1.5 rounded text-sm font-medium transition-colors",
                    pathname.startsWith("/projects/demo")
                      ? "bg-slate-100 text-slate-900"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                  )}
                >
                  Demo Project
                </Link>
              </nav>
            )}
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <span className="hidden sm:block text-sm text-slate-500">{user.email}</span>
                <button
                  onClick={handleSignOut}
                  className="text-sm text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded hover:bg-slate-50 transition-colors"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link href="/pricing" className="text-sm text-slate-600 hover:text-slate-900">
                  Pricing
                </Link>
                <Link
                  href="/auth/login"
                  className="text-sm bg-[#4f46e5] text-white px-4 py-1.5 rounded hover:bg-indigo-700 transition-colors font-medium"
                >
                  Sign in
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
