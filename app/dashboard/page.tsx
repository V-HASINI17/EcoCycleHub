import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  try {
    // Get user profile to determine role-based redirect
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .single()

    // If profile doesn't exist, create it with default values
    if (profileError || !profile) {
      console.log("[v0] Profile not found, creating default profile for user:", data.user.id)

      // Create a basic profile with default citizen role
      const { error: insertError } = await supabase.from("profiles").insert({
        id: data.user.id,
        email: data.user.email || "",
        full_name: data.user.user_metadata?.full_name || "User",
        role: data.user.user_metadata?.role || "citizen",
        phone: data.user.user_metadata?.phone || "",
        address: data.user.user_metadata?.address || "",
        city: data.user.user_metadata?.city || "",
        state: data.user.user_metadata?.state || "",
        pincode: data.user.user_metadata?.pincode || "",
      })

      if (insertError) {
        console.error("[v0] Error creating profile:", insertError)
        // Fallback to citizen dashboard if profile creation fails
        redirect("/citizen")
      }

      // Redirect to citizen dashboard for new users
      redirect("/citizen")
    }

    // Redirect based on user role
    if (profile?.role) {
      switch (profile.role) {
        case "admin":
          redirect("/admin")
        case "seller":
          redirect("/seller")
        case "collector":
          redirect("/collector")
        case "department":
          redirect("/department")
        default:
          redirect("/citizen")
      }
    }

    // Default redirect for users without a specific role
    redirect("/citizen")
  } catch (error) {
    console.error("[v0] Dashboard error:", error)
    // Fallback redirect to prevent infinite loops
    redirect("/citizen")
  }
}
