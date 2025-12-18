// app/settings/page.tsx

"use client"

import { useAuth } from "@/contexts/auth-context"
import { ChangePasswordForm } from "@/components/change-password-form"
import { User, Mail, Calendar, Users, Shield } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

export default function SettingsPage() {
  const { user, userProfile, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login")
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    )
  }

  if (!user || !userProfile) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-12 px-4 sm:px-6 lg:px-8">

      <div className="absolute top-20 left-10 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />

      <div className="max-w-4xl mx-auto relative z-10">

        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">Account Settings</h1>
          <p className="text-slate-400">Manage your account details and security</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-white mb-6">Profile Information</h2>

            <div className="space-y-4">

              <div className="flex items-start gap-3">
                <User className="w-5 h-5 text-emerald-400 mt-1" />
                <div>
                  <p className="text-sm text-slate-400">Name</p>
                  <p className="text-white font-medium">{userProfile.displayName || "Not set"}</p>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-emerald-400 mt-1" />
                <div>
                  <p className="text-sm text-slate-400">Email</p>
                  <p className="text-white font-medium">{userProfile.email}</p>
                </div>
              </div>

              {userProfile.dateOfBirth && (
                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-emerald-400 mt-1" />
                  <div>
                    <p className="text-sm text-slate-400">Date of Birth</p>
                    <p className="text-white font-medium">
                      {new Date(userProfile.dateOfBirth).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              )}

              {userProfile.gender && (
                <div className="flex items-start gap-3">
                  <Users className="w-5 h-5 text-emerald-400 mt-1" />
                  <div>
                    <p className="text-sm text-slate-400">Gender</p>
                    <p className="text-white font-medium capitalize">{userProfile.gender}</p>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3">
                <Shield className="w-5 h-5 text-emerald-400 mt-1" />
                <div>
                  <p className="text-sm text-slate-400">Account Type</p>
                  <p className="text-white font-medium capitalize">
                    {userProfile.role || "user"}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-700">
              <p className="text-xs text-slate-500">
                Account created: {new Date(userProfile.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div>
            <ChangePasswordForm />
          </div>
        </div>

        <div className="mt-8 text-center">
          <button
            onClick={() => router.push("/")}
            className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
          >
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  )
}