import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { requestId } = await request.json()

    // Verify collector access
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Check if user is a collector and assigned to this request
    const { data: collectorProfile } = await supabase.from("collector_profiles").select("id").eq("id", user.id).single()

    if (!collectorProfile) {
      return NextResponse.json({ error: "Not a collector" }, { status: 403 })
    }

    // Mark request as collected
    const { error, data } = await supabase
      .from("waste_collection_requests")
      .update({
        status: "collected",
        collected_date: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", requestId)
      .eq("collector_id", user.id)
      .eq("status", "assigned")
      .select()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    if (!data || data.length === 0) {
      return NextResponse.json({ error: "Request not found or already collected" }, { status: 400 })
    }

    // Update collector's total collections
    const { error: updateError } = await supabase.rpc("increment_collector_collections", {
      collector_id: user.id,
    })

    if (updateError) {
      console.error("Error updating collector stats:", updateError)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
