import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { requestId, collectorId } = await request.json()

    // Verify admin access
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()
    if (profile?.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    // Verify collector exists
    const { data: collectorProfile } = await supabase.from("collector_profiles").select("id").eq("id", collectorId).single()
    if (!collectorProfile) {
      return NextResponse.json({ error: "Invalid collector ID" }, { status: 400 })
    }

    // Assign collector to request
    const { error } = await supabase
      .from("waste_collection_requests")
      .update({
        collector_id: collectorId,
        status: "assigned",
        scheduled_date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split("T")[0], // Tomorrow
        updated_at: new Date().toISOString(),
      })
      .eq("id", requestId)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
