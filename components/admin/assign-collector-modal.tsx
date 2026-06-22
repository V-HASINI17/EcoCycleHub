"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Truck, Star } from "lucide-react"

interface Collector {
  id: string
  collector_id: string
  vehicle_type: string
  service_areas: string[]
  rating: number
  total_collections: number
  is_active: boolean
  profiles: {
    full_name: string
    phone: string
    city: string
  }
}

interface AssignCollectorModalProps {
  isOpen: boolean
  onClose: () => void
  requestId: string
  onAssigned: () => void
}

export function AssignCollectorModal({ isOpen, onClose, requestId, onAssigned }: AssignCollectorModalProps) {
  const [collectors, setCollectors] = useState<Collector[]>([])
  const [selectedCollector, setSelectedCollector] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isAssigning, setIsAssigning] = useState(false)

  useEffect(() => {
    if (isOpen) {
      fetchCollectors()
    }
  }, [isOpen])

  const fetchCollectors = async () => {
    setIsLoading(true)
    const supabase = createClient()
    const { data, error } = await supabase
      .from("collector_profiles")
      .select(
        `
        *,
        profiles (
          full_name,
          phone,
          city
        )
      `,
      )
      .eq("is_active", true)
      .order("rating", { ascending: false })

    if (error) {
      console.error("Error fetching collectors:", error)
    } else {
      setCollectors(data || [])
    }
    setIsLoading(false)
  }

  const handleAssign = async () => {
    if (!selectedCollector) return

    setIsAssigning(true)
    try {
      const response = await fetch("/api/assign-collector", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          requestId,
          collectorId: selectedCollector,
        }),
      })

      if (response.ok) {
        onAssigned()
        onClose()
        setSelectedCollector("")
      } else {
        console.error("Failed to assign collector")
      }
    } catch (error) {
      console.error("Error assigning collector:", error)
    } finally {
      setIsAssigning(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Assign Collector</DialogTitle>
          <DialogDescription>Select a collector to assign to this waste collection request.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Select value={selectedCollector} onValueChange={setSelectedCollector}>
            <SelectTrigger>
              <SelectValue placeholder="Select a collector" />
            </SelectTrigger>
            <SelectContent>
              {collectors.map((collector) => (
                <SelectItem key={collector.id} value={collector.id}>
                  <div className="flex items-center gap-2">
                    <Truck className="h-4 w-4" />
                    <span>{collector.profiles.full_name}</span>
                    <Badge variant="outline">{collector.collector_id}</Badge>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {selectedCollector && (
            <div className="p-4 bg-gray-50 rounded-lg">
              {(() => {
                const collector = collectors.find((c) => c.id === selectedCollector)
                if (!collector) return null
                return (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium">{collector.profiles.full_name}</h4>
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-400 fill-current" />
                        <span className="text-sm">{collector.rating}</span>
                      </div>
                    </div>
                    <div className="text-sm text-gray-600">
                      <p>Phone: {collector.profiles.phone}</p>
                      <p>City: {collector.profiles.city}</p>
                      <p>Vehicle: {collector.vehicle_type}</p>
                      <p>Collections: {collector.total_collections}</p>
                      <p>Service Areas: {collector.service_areas?.join(", ")}</p>
                    </div>
                  </div>
                )
              })()}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleAssign} disabled={!selectedCollector || isAssigning}>
            {isAssigning ? "Assigning..." : "Assign Collector"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
