import { redirect, notFound } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Navigation } from "@/components/Navigation"
import { NewSubmittalForm } from "./NewSubmittalForm"

interface Props {
  params: { id: string }
}

export default async function NewSubmittalPage({ params }: Props) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: project } = await supabase
    .from("projects")
    .select("id, name")
    .eq("id", params.id)
    .eq("user_id", user.id)
    .single()

  if (!project) notFound()

  // Get the next submittal number
  const { data: lastSubmittal } = await supabase
    .from("submittals")
    .select("submittal_number")
    .eq("project_id", params.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .single()

  let nextNumber = "SUB-001"
  if (lastSubmittal?.submittal_number) {
    const match = lastSubmittal.submittal_number.match(/SUB-(\d+)/)
    if (match) {
      const n = parseInt(match[1]) + 1
      nextNumber = `SUB-${String(n).padStart(3, "0")}`
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation user={user} />

      <main className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-sm text-slate-500 mb-4 flex items-center gap-1.5">
          <Link href="/dashboard" className="hover:text-slate-700">Dashboard</Link>
          <span>/</span>
          <Link href={`/projects/${params.id}`} className="hover:text-slate-700">{project.name}</Link>
          <span>/</span>
          <span>New Submittal</span>
        </div>

        <h1 className="text-2xl font-bold text-[#334155] mb-6">New Submittal</h1>

        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <NewSubmittalForm projectId={params.id} suggestedNumber={nextNumber} />
        </div>
      </main>
    </div>
  )
}
