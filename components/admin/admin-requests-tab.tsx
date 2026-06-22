"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AssignCollectorModal } from "./assign-collector-modal"
import { Recycle, CheckCircle, Clock, Truck } from "lucide-react"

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
  scheduled_date: string
  collected_date: string
  profiles: {
    full_name: string
  } | null
  collector_profiles: {
    profiles: {
      full_name: string
    }
  } | null
}

export function AdminRequestsTab() {
  const [requests, setRequests] = useState<WasteRequest[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    fetchRequests()
  }, [])

  const fetchRequests = async () => {
    const supabase = createClient()
    const { data, error } = await supabase
      .from("waste_collection_requests")
      .select(
        `
        *,
        profiles(full_name),
        collector_profiles(
          profiles(full_name)
        )
      `,
      )
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching requests:", error)
    } else {
      setRequests(data || [])
    }
    setIsLoading(false)
  }

  const handleAssignCollector = (requestId: string) => {
    setSelectedRequestId(requestId)
    setIsModalOpen(true)
  }

  const handleAssignmentComplete = () => {
    fetchRequests() // Refresh the list
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "collected":
        return "default"
      case "assigned":
        return "secondary"
      case "pending":
        return "outline"
      default:
        return "outline"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "collected":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "assigned":
        return <Truck className="h-4 w-4 text-blue-500" />
      case "pending":
        return <Clock className="h-4 w-4 text-orange-500" />
      default:
        return null
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Recycle className="h-8 w-8 text-green-600 animate-spin mr-2" />
          <span>Loading requests...</span>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Waste Collection Requests</CardTitle>
          <CardDescription>Manage and assign waste collection requests from citizens</CardDescription>
        </CardHeader>
        <CardContent>
          {requests.length > 0 ? (
            <div className="space-y-4">
              {requests.map((request) => (
                <div key={request.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-medium">{request.profiles?.full_name || request.full_name}</h4>
                        <Badge variant={getStatusColor(request.status)} className="flex items-center gap-1">
                          {getStatusIcon(request.status)}
                          {request.status}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                        <div>
                          <p>
                            <span className="font-medium">Email:</span> {request.email}
                          </p>
                          <p>
                            <span className="font-medium">Phone:</span> {request.phone}
                          </p>
                          <p>
                            <span className="font-medium">Address:</span> {request.address}
                          </p>
                        </div>
                        <div>
                          <p>
                            <span className="font-medium">Waste Types:</span> {request.waste_types?.join(", ")}
                          </p>
                          <p>
                            <span className="font-medium">Quantity:</span> {request.estimated_quantity}
                          </p>
                          <p>
                            <span className="font-medium">Preferred Time:</span> {request.preferred_time || "Any time"}
                          </p>
                        </div>
                      </div>
                      {request.special_instructions && (
                        <p className="text-sm text-gray-600 mt-2">
                          <span className="font-medium">Special Instructions:</span> {request.special_instructions}
                        </p>
                      )}
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                        <span>Requested: {new Date(request.created_at).toLocaleDateString()}</span>
                        {request.scheduled_date && (
                          <span>Scheduled: {new Date(request.scheduled_date).toLocaleDateString()}</span>
                        )}
                        {request.collected_date && (
                          <span>Collected: {new Date(request.collected_date).toLocaleDateString()}</span>
                        )}
                      </div>
                      {request.collector_profiles && (
                        <p className="text-sm text-blue-600 mt-1">
                          Assigned to: {request.collector_profiles.profiles.full_name}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col gap-2 ml-4">
                      {request.status === "pending" && (
                        <Button size="sm" onClick={() => handleAssignCollector(request.id)}>
                          Assign Collector
                        </Button>
                      )}
                      {request.status === "assigned" && (
                        <Button size="sm" variant="outline">
                          Track Progress
                        </Button>
                      )}
                      <Button size="sm" variant="outline">
                        View Details
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Recycle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No collection requests found</p>
            </div>
          )}
        </CardContent>
      </Card>

      <AssignCollectorModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        requestId={selectedRequestId || ""}
        onAssigned={handleAssignmentComplete}
      />
    </>
  )
}
