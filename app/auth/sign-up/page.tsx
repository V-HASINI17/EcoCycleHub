"use client"

import type React from "react"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Recycle, User, Truck, Store, Shield, Building, Eye, EyeOff } from "lucide-react"

export default function SignUpPage() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    fullName: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  })
  const [role, setRole] = useState("citizen")
  const [roleSpecificData, setRoleSpecificData] = useState({
    collectorId: "",
    licenseNumber: "",
    vehicleType: "",
    businessId: "",
    businessName: "",
    businessType: "",
    gstNumber: "",
    departmentName: "",
    departmentType: "",
    jurisdiction: "",
    contactPerson: "",
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match")
      setIsLoading(false)
      return
    }

    try {
      const { error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || `${window.location.origin}/dashboard`,
          data: {
            full_name: formData.fullName,
            role: role,
            phone: formData.phone,
            address: formData.address,
            city: formData.city,
            state: formData.state,
            pincode: formData.pincode,
            ...roleSpecificData,
          },
        },
      })
      if (error) throw error
      router.push("/auth/sign-up-success")
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  const updateFormData = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value })
  }

  const updateRoleSpecificData = (field: string, value: string) => {
    setRoleSpecificData({ ...roleSpecificData, [field]: value })
  }

  const getRoleIcon = (roleType: string) => {
    switch (roleType) {
      case "citizen":
        return <User className="h-4 w-4" />
      case "collector":
        return <Truck className="h-4 w-4" />
      case "seller":
        return <Store className="h-4 w-4" />
      case "admin":
        return <Shield className="h-4 w-4" />
      case "department":
        return <Building className="h-4 w-4" />
      default:
        return <User className="h-4 w-4" />
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 p-4">
      <div className="w-full max-w-2xl">
        <div className="flex flex-col gap-6">
          {/* Logo and Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Recycle className="h-8 w-8 text-green-600" />
              <h1 className="text-2xl font-bold text-gray-900">EcoCycle Hub</h1>
            </div>
            <h2 className="text-xl font-semibold text-gray-800">Create Your Account</h2>
            <p className="text-gray-600">Join our sustainable community today</p>
          </div>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg">Account Registration</CardTitle>
              <CardDescription>Choose your role and fill in your details to get started</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={role} onValueChange={setRole} className="w-full">
                <TabsList className="grid w-full grid-cols-3 mb-6">
                  <TabsTrigger value="citizen" className="flex items-center gap-1">
                    {getRoleIcon("citizen")}
                    <span className="hidden sm:inline">Citizen</span>
                  </TabsTrigger>
                  <TabsTrigger value="collector" className="flex items-center gap-1">
                    {getRoleIcon("collector")}
                    <span className="hidden sm:inline">Collector</span>
                  </TabsTrigger>
                  <TabsTrigger value="seller" className="flex items-center gap-1">
                    {getRoleIcon("seller")}
                    <span className="hidden sm:inline">Seller</span>
                  </TabsTrigger>
                </TabsList>

                <div className="flex gap-2 mb-6">
                  <Button
                    type="button"
                    variant={role === "department" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setRole("department")}
                    className="flex items-center gap-1"
                  >
                    {getRoleIcon("department")}
                    Department
                  </Button>
                </div>

                <form onSubmit={handleSignUp} className="space-y-4">
                  {/* Basic Information */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="fullName">Full Name *</Label>
                      <Input
                        id="fullName"
                        type="text"
                        required
                        value={formData.fullName}
                        onChange={(e) => updateFormData("fullName", e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address *</Label>
                      <Input
                        id="email"
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => updateFormData("email", e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="password">Password *</Label>
                      <div className="relative">
                        <Input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          required
                          value={formData.password}
                          onChange={(e) => updateFormData("password", e.target.value)}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirm Password *</Label>
                      <div className="relative">
                        <Input
                          id="confirmPassword"
                          type={showConfirmPassword ? "text" : "password"}
                          required
                          value={formData.confirmPassword}
                          onChange={(e) => updateFormData("confirmPassword", e.target.value)}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        >
                          {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => updateFormData("phone", e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="city">City</Label>
                      <Input
                        id="city"
                        type="text"
                        value={formData.city}
                        onChange={(e) => updateFormData("city", e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Textarea
                      id="address"
                      value={formData.address}
                      onChange={(e) => updateFormData("address", e.target.value)}
                      placeholder="Enter your complete address"
                    />
                  </div>

                  {/* Role-specific fields */}
                  {role === "collector" && (
                    <div className="space-y-4 border-t pt-4">
                      <h3 className="font-semibold text-gray-900">Collector Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="collectorId">Collector ID</Label>
                          <Input
                            id="collectorId"
                            type="text"
                            value={roleSpecificData.collectorId}
                            onChange={(e) => updateRoleSpecificData("collectorId", e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="licenseNumber">License Number</Label>
                          <Input
                            id="licenseNumber"
                            type="text"
                            value={roleSpecificData.licenseNumber}
                            onChange={(e) => updateRoleSpecificData("licenseNumber", e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="vehicleType">Vehicle Type</Label>
                        <Select
                          value={roleSpecificData.vehicleType}
                          onValueChange={(value) => updateRoleSpecificData("vehicleType", value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select vehicle type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="truck">Truck</SelectItem>
                            <SelectItem value="van">Van</SelectItem>
                            <SelectItem value="auto">Auto Rickshaw</SelectItem>
                            <SelectItem value="bicycle">Bicycle</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  )}

                  {role === "seller" && (
                    <div className="space-y-4 border-t pt-4">
                      <h3 className="font-semibold text-gray-900">Business Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="businessName">Business Name</Label>
                          <Input
                            id="businessName"
                            type="text"
                            value={roleSpecificData.businessName}
                            onChange={(e) => updateRoleSpecificData("businessName", e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="businessId">Business Registration ID</Label>
                          <Input
                            id="businessId"
                            type="text"
                            value={roleSpecificData.businessId}
                            onChange={(e) => updateRoleSpecificData("businessId", e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="businessType">Business Type</Label>
                          <Input
                            id="businessType"
                            type="text"
                            value={roleSpecificData.businessType}
                            onChange={(e) => updateRoleSpecificData("businessType", e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="gstNumber">GST Number</Label>
                          <Input
                            id="gstNumber"
                            type="text"
                            value={roleSpecificData.gstNumber}
                            onChange={(e) => updateRoleSpecificData("gstNumber", e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {role === "department" && (
                    <div className="space-y-4 border-t pt-4">
                      <h3 className="font-semibold text-gray-900">Department Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="departmentName">Department Name</Label>
                          <Input
                            id="departmentName"
                            type="text"
                            value={roleSpecificData.departmentName}
                            onChange={(e) => updateRoleSpecificData("departmentName", e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="departmentType">Department Type</Label>
                          <Select
                            value={roleSpecificData.departmentType}
                            onValueChange={(value) => updateRoleSpecificData("departmentType", value)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select department type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="municipal">Municipal Corporation</SelectItem>
                              <SelectItem value="environment">Environment Department</SelectItem>
                              <SelectItem value="health">Health Department</SelectItem>
                              <SelectItem value="sanitation">Sanitation Department</SelectItem>
                              <SelectItem value="waste-management">Waste Management Authority</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                  )}

                  {error && <p className="text-sm text-red-500 text-center">{error}</p>}

                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? "Creating Account..." : "Create Account"}
                  </Button>

                  <div className="text-center text-sm">
                    Already have an account?{" "}
                    <Link href="/auth/login" className="underline underline-offset-4 hover:text-primary">
                      Sign in here
                    </Link>
                  </div>
                </form>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
