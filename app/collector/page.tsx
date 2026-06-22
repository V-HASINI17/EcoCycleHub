import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { CollectorDashboardClient } from "@/components/collector/collector-dashboard-client"

export default async function CollectorDashboard() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Get user profile
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", data.user.id).single()

  // Get collector profile
  const { data: collectorProfile } = await supabase
    .from("collector_profiles")
    .select("*")
    .eq("id", data.user.id)
    .single()

  // Get assigned collection requests
  const { data: assignedRequests } = await supabase
    .from("waste_collection_requests")
    .select("*, profiles(full_name)")
    .eq("collector_id", data.user.id)
    .order("created_at", { ascending: false })

  return (
    <CollectorDashboardClient
      profile={profile}
      collectorProfile={collectorProfile}
      assignedRequests={assignedRequests || []}
    />
  )
}
