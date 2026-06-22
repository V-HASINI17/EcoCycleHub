"use client"

import type React from "react"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Recycle, User, Truck, Store, Shield, Building, Eye, EyeOff } from "lucide-react"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState("citizen")
  const [additionalFields, setAdditionalFields] = useState({
    adminCode: "",
    department: "",
    collectorId: "",
    businessId: "",
  })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
        options: {
          emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || `${window.location.origin}/dashboard`,
        },
      })
      if (error) throw error

      // Redirect based on role
      const redirectPath = getRedirectPath(role)
      router.push(redirectPath)
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  const getRedirectPath = (userRole: string) => {
    switch (userRole) {
      case "admin":
        return "/admin"
      case "seller":
        return "/seller"
      case "collector":
        return "/collector"
      case "department":
        return "/department"
      default:
        return "/dashboard"
    }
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

  const getRoleDescription = (roleType: string) => {
    switch (roleType) {
      case "citizen":
        return "Join our community of eco-conscious citizens"
      case "collector":
        return "Access your collection routes and schedules"
      case "seller":
        return "Manage your eco-products and sales"
      case "admin":
        return "Administrative access for authorized personnel"
      case "department":
        return "Government department access for officials"
      default:
        return ""
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 p-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col gap-6">
          {/* Logo and Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Recycle className="h-8 w-8 text-green-600" />
              <h1 className="text-2xl font-bold text-gray-900">EcoCycle Hub</h1>
            </div>
            <h2 className="text-xl font-semibold text-gray-800">Welcome Back!</h2>
            <p className="text-gray-600">Sign in to your account to continue</p>
          </div>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg">Choose Your Role</CardTitle>
              <CardDescription>Select your account type to access the appropriate dashboard</CardDescription>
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
                    variant={role === "admin" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setRole("admin")}
                    className="flex items-center gap-1"
                  >
                    {getRoleIcon("admin")}
                    Admin
                  </Button>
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

                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="m@example.com"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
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

                  {/* Role-specific fields */}
                  {role === "admin" && (
                    <div className="space-y-2">
                      <Label htmlFor="adminCode">Admin Access Code</Label>
                      <Input
                        id="adminCode"
                        type="text"
                        placeholder="Enter admin access code"
                        value={additionalFields.adminCode}
                        onChange={(e) =>
                          setAdditionalFields({
                            ...additionalFields,
                            adminCode: e.target.value,
                          })
                        }
                      />
                    </div>
                  )}

                  {role === "department" && (
                    <div className="space-y-2">
                      <Label htmlFor="department">Department</Label>
                      <Select
                        value={additionalFields.department}
                        onValueChange={(value) =>
                          setAdditionalFields({
                            ...additionalFields,
                            department: value,
                          })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select Department" />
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
                  )}

                  {role === "collector" && (
                    <div className="space-y-2">
                      <Label htmlFor="collectorId">Collector ID</Label>
                      <Input
                        id="collectorId"
                        type="text"
                        placeholder="Enter your collector ID"
                        value={additionalFields.collectorId}
                        onChange={(e) =>
                          setAdditionalFields({
                            ...additionalFields,
                            collectorId: e.target.value,
                          })
                        }
                      />
                    </div>
                  )}

                  {role === "seller" && (
                    <div className="space-y-2">
                      <Label htmlFor="businessId">Business Registration ID</Label>
                      <Input
                        id="businessId"
                        type="text"
                        placeholder="Enter business registration ID"
                        value={additionalFields.businessId}
                        onChange={(e) =>
                          setAdditionalFields({
                            ...additionalFields,
                            businessId: e.target.value,
                          })
                        }
                      />
                    </div>
                  )}

                  <div className="text-sm text-gray-600 text-center">{getRoleDescription(role)}</div>

                  {error && <p className="text-sm text-red-500 text-center">{error}</p>}

                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? "Signing in..." : `Sign In as ${role.charAt(0).toUpperCase() + role.slice(1)}`}
                  </Button>

                  <div className="text-center text-sm">
                    Don't have an account?{" "}
                    <Link href="/auth/sign-up" className="underline underline-offset-4 hover:text-primary">
                      Sign up here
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
