"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Truck, LogOut, MapPin, Clock, CheckCircle, AlertCircle, Phone } from "lucide-react"

interface Profile {
  id: string
  full_name: string
  email: string
  role: string
}

interface CollectorProfile {
  id: string
  collector_id: string
  rating: number
  total_collections: number
  is_active: boolean
}

interface WasteRequest {
  id: string
  full_name: string
  email: string
  phone: string
  address: string
  waste_types: string[]
  estimated_quantity: string
  preferred_time: string
  special_instructions: string
  status: string
  created_at: string
  profiles: {
    full_name: string
  } | null
}

interface CollectorDashboardClientProps {
  profile: Profile | null
  collectorProfile: CollectorProfile | null
  assignedRequests: WasteRequest[]
}

export function CollectorDashboardClient({
  profile,
  collectorProfile,
  assignedRequests: initialRequests,
}: CollectorDashboardClientProps) {
  const [assignedRequests, setAssignedRequests] = useState(initialRequests)
  const [isUpdating, setIsUpdating] = useState(false)
  const router = useRouter()

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/")
  }

  const markAsCollected = async (requestId: string) => {
    setIsUpdating(true)
    try {
      const response = await fetch("/api/mark-collected", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ requestId }),
      })

      if (response.ok) {
        // Update the local state
        setAssignedRequests(
          assignedRequests.map((request) => (request.id === requestId ? { ...request, status: "collected" } : request)),
        )
      } else {
        console.error("Failed to mark as collected")
      }
    } catch (error) {
      console.error("Error marking as collected:", error)
    } finally {
      setIsUpdating(false)
    }
  }

  const contactCustomer = (phone: string) => {
    window.open(`tel:${phone}`, "_self")
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <Truck className="h-8 w-8 text-blue-600" />
              <span className="text-xl font-bold text-gray-900">Collector Portal</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">Welcome, {profile?.full_name || "Collector"}</span>
              <Button variant="outline" size="sm" onClick={handleSignOut}>
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Collector Dashboard</h1>
          <p className="text-gray-600">Manage your collection routes and track performance</p>
        </div>

        {/* Collector Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Collections</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{collectorProfile?.total_collections || 0}</div>
              <p className="text-xs text-muted-foreground">Completed pickups</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Rating</CardTitle>
              <div className="text-yellow-500">★</div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{collectorProfile?.rating || "0.0"}</div>
              <p className="text-xs text-muted-foreground">Average customer rating</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
              <AlertCircle className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">
                {assignedRequests?.filter((r) => r.status === "assigned").length || 0}
              </div>
              <p className="text-xs text-muted-foreground">Awaiting collection</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Status</CardTitle>
              <div className={`h-3 w-3 rounded-full ${collectorProfile?.is_active ? "bg-green-500" : "bg-red-500"}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{collectorProfile?.is_active ? "Active" : "Inactive"}</div>
              <p className="text-xs text-muted-foreground">Current status</p>
            </CardContent>
          </Card>
        </div>

        {/* Assigned Requests */}
        <Card>
          <CardHeader>
            <CardTitle>Assigned Collection Requests</CardTitle>
            <CardDescription>Your current and upcoming waste collection assignments</CardDescription>
          </CardHeader>
          <CardContent>
            {assignedRequests && assignedRequests.length > 0 ? (
              <div className="space-y-4">
                {assignedRequests.map((request) => (
                  <div key={request.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-medium">{request.profiles?.full_name || request.full_name}</h4>
                        <Badge
                          variant={
                            request.status === "collected"
                              ? "default"
                              : request.status === "assigned"
                                ? "secondary"
                                : "outline"
                          }
                        >
                          {request.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                        <div className="flex items-center gap-1">
                          <MapPin className="h-4 w-4" />
                          <span>{request.address}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          <span>{request.preferred_time || "Any time"}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Phone className="h-4 w-4" />
                          <span>{request.phone}</span>
                        </div>
                      </div>
                      <div className="text-sm">
                        <span className="font-medium">Waste Types:</span> {request.waste_types?.join(", ")}
                      </div>
                      <div className="text-sm">
                        <span className="font-medium">Quantity:</span> {request.estimated_quantity}
                      </div>
                      {request.special_instructions && (
                        <div className="text-sm mt-1">
                          <span className="font-medium">Notes:</span> {request.special_instructions}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col gap-2">
                      {request.status === "assigned" && (
                        <>
                          <Button size="sm" onClick={() => markAsCollected(request.id)} disabled={isUpdating}>
                            {isUpdating ? "Updating..." : "Mark as Collected"}
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => contactCustomer(request.phone)}>
                            <Phone className="h-4 w-4 mr-1" />
                            Call Customer
                          </Button>
                        </>
                      )}
                      {request.status === "collected" && (
                        <div className="flex items-center gap-1 text-green-600">
                          <CheckCircle className="h-4 w-4" />
                          <span className="text-sm">Completed</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Truck className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No collection requests assigned yet</p>
                <p className="text-sm text-gray-500 mt-2">New requests will appear here when assigned by the admin</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
