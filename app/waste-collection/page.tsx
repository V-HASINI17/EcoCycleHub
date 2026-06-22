"use client"

import type React from "react"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { useRouter } from "next/navigation"
import { Recycle, Truck, MapPin } from "lucide-react"

const wasteTypes = [
  { id: "food", label: "Food Waste", icon: "🍎", description: "Organic kitchen waste, peels, leftovers" },
  { id: "plastic", label: "Plastic Waste", icon: "🍶", description: "Bottles, containers, packaging" },
  { id: "clothes", label: "Clothes & Textiles", icon: "👕", description: "Old clothes, fabric, shoes" },
  { id: "paper", label: "Paper & Cardboard", icon: "📄", description: "Newspapers, boxes, documents" },
  { id: "electronics", label: "Electronics", icon: "📱", description: "Phones, batteries, appliances" },
  { id: "other", label: "Other Materials", icon: "📦", description: "Glass, metal, mixed waste" },
]

export default function WasteCollectionPage() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    wasteTypes: [] as string[],
    estimatedQuantity: "",
    preferredTime: "",
    specialInstructions: "",
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const router = useRouter()

  const handleWasteTypeChange = (wasteType: string, checked: boolean) => {
    if (checked) {
      setFormData({
        ...formData,
        wasteTypes: [...formData.wasteTypes, wasteType],
      })
    } else {
      setFormData({
        ...formData,
        wasteTypes: formData.wasteTypes.filter((type) => type !== wasteType),
      })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    const supabase = createClient()

    try {
      // Get current user
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        router.push("/auth/login")
        return
      }

      // Insert waste collection request
      const { error } = await supabase.from("waste_collection_requests").insert({
        user_id: user.id,
        full_name: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        waste_types: formData.wasteTypes,
        estimated_quantity: formData.estimatedQuantity,
        preferred_time: formData.preferredTime,
        special_instructions: formData.specialInstructions,
      })

      if (error) throw error

      setSuccess(true)
      // Reset form
      setFormData({
        fullName: "",
        email: "",
        phone: "",
        address: "",
        wasteTypes: [],
        estimatedQuantity: "",
        preferredTime: "",
        specialInstructions: "",
      })
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
              <Truck className="h-6 w-6 text-green-600" />
            </div>
            <CardTitle className="text-2xl">Request Submitted!</CardTitle>
            <CardDescription>Your waste collection request has been successfully submitted.</CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-sm text-gray-600 mb-6">
              You'll receive an email with your assigned collector's details and pickup schedule within 2-3 business
              days.
            </p>
            <div className="space-y-2">
              <Button onClick={() => router.push("/citizen")} className="w-full">
                Back to Dashboard
              </Button>
              <Button variant="outline" onClick={() => setSuccess(false)} className="w-full">
                Submit Another Request
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <Recycle className="h-8 w-8 text-green-600" />
              <span className="text-xl font-bold text-gray-900">EcoCycle Hub</span>
            </div>
            <Button variant="outline" onClick={() => router.back()}>
              Back
            </Button>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Schedule Waste Collection</h1>
          <p className="text-lg text-gray-600">
            Our certified collectors will come to your doorstep to collect your recyclable waste
          </p>
        </div>

        {/* Process Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="text-center">
            <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
              <span className="text-xl font-bold text-blue-600">1</span>
            </div>
            <h3 className="font-semibold mb-2">Provide Details</h3>
            <p className="text-sm text-gray-600">Fill out the form with your contact information and waste details</p>
          </div>
          <div className="text-center">
            <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
              <span className="text-xl font-bold text-green-600">2</span>
            </div>
            <h3 className="font-semibold mb-2">Get Collector Info</h3>
            <p className="text-sm text-gray-600">Receive email with collector details and pickup schedule</p>
          </div>
          <div className="text-center">
            <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-purple-100 flex items-center justify-center">
              <span className="text-xl font-bold text-purple-600">3</span>
            </div>
            <h3 className="font-semibold mb-2">Schedule Pickup</h3>
            <p className="text-sm text-gray-600">Get your waste collected within 2-3 business days</p>
          </div>
        </div>

        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Collection Request Form
            </CardTitle>
            <CardDescription>Please provide accurate information for efficient collection</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Personal Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name *</Label>
                  <Input
                    id="fullName"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="preferredTime">Preferred Collection Time</Label>
                  <Select
                    value={formData.preferredTime}
                    onValueChange={(value) => setFormData({ ...formData, preferredTime: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select time slot" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="morning">Morning (8 AM - 12 PM)</SelectItem>
                      <SelectItem value="afternoon">Afternoon (12 PM - 4 PM)</SelectItem>
                      <SelectItem value="evening">Evening (4 PM - 7 PM)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Complete Address *</Label>
                <Textarea
                  id="address"
                  required
                  placeholder="House/Flat No., Street, Area, City, State, PIN Code"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>

              {/* Waste Types */}
              <div className="space-y-4">
                <Label>Type of Waste (Select all that apply) *</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {wasteTypes.map((wasteType) => (
                    <div key={wasteType.id} className="flex items-start space-x-3 p-3 border rounded-lg">
                      <Checkbox
                        id={wasteType.id}
                        checked={formData.wasteTypes.includes(wasteType.id)}
                        onCheckedChange={(checked) => handleWasteTypeChange(wasteType.id, checked as boolean)}
                      />
                      <div className="flex-1">
                        <label htmlFor={wasteType.id} className="flex items-center gap-2 cursor-pointer">
                          <span className="text-lg">{wasteType.icon}</span>
                          <div>
                            <div className="font-medium">{wasteType.label}</div>
                            <div className="text-sm text-gray-600">{wasteType.description}</div>
                          </div>
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="estimatedQuantity">Estimated Quantity</Label>
                <Select
                  value={formData.estimatedQuantity}
                  onValueChange={(value) => setFormData({ ...formData, estimatedQuantity: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select quantity" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="small">Small (1-2 bags)</SelectItem>
                    <SelectItem value="medium">Medium (3-5 bags)</SelectItem>
                    <SelectItem value="large">Large (6-10 bags)</SelectItem>
                    <SelectItem value="bulk">Bulk (More than 10 bags)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="specialInstructions">Additional Notes</Label>
                <Textarea
                  id="specialInstructions"
                  placeholder="Any special instructions or additional information..."
                  value={formData.specialInstructions}
                  onChange={(e) => setFormData({ ...formData, specialInstructions: e.target.value })}
                />
              </div>

              {error && <p className="text-sm text-red-500">{error}</p>}

              <Button type="submit" className="w-full" disabled={isLoading || formData.wasteTypes.length === 0}>
                {isLoading ? "Submitting..." : "Submit Collection Request"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
