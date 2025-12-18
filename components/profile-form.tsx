"use client"

import type React from "react"
import { useState, useRef, useLayoutEffect } from "react"
import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"
import { updateUser } from "@/lib/firestore"
import type { User } from "@/lib/types"
import { AlertCircle, Mail, Calendar, Users } from "lucide-react"
import gsap from "gsap"

interface ProfileFormProps {
  userProfile: User
}

function SuccessModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  if (!isOpen) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl p-8 max-w-sm mx-4 animate-in fade-in zoom-in duration-300">
        <div className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Profile Updated</h3>
            <p className="text-sm text-gray-600 mt-1">Your changes have been saved successfully</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export function ProfileForm({ userProfile }: ProfileFormProps) {
  const { user } = useAuth()
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    displayName: userProfile.displayName || "",
    phone: userProfile.phone || "",
    passport: userProfile.passport || "",
    email: userProfile.email || "",
    dateOfBirth: userProfile.dateOfBirth || "",
    gender: userProfile.gender || ("" as const),
  })

  // Animation refs
  const containerRef = useRef(null)
  const formRef = useRef<HTMLFormElement>(null)
  const inputRefs = useRef<(HTMLDivElement | null)[]>([])

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(formRef.current, { opacity: 0, y: 20, duration: 0.6, ease: "power3.out" })
      gsap.from(inputRefs.current.filter(Boolean), {
        opacity: 0,
        x: -20,
        stagger: 0.1,
        duration: 0.4,
        ease: "power2.out",
      })
    }, containerRef)
    return () => ctx.revert()
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      if (!user) throw new Error("User not authenticated")
      await updateUser(user.uid, {
        displayName: formData.displayName,
        phone: formData.phone,
        passport: formData.passport,
        dateOfBirth: formData.dateOfBirth,
        gender: formData.gender || undefined,
      })
      setShowSuccess(true)
      setTimeout(() => router.push("/"), 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update profile")
    } finally {
      setIsLoading(false)
    }
  }

  return (
      <div className="p-6 border-slate-700/50 rounded-2xl">
        <h1 className="text-2xl font-bold text-white text-center mb-6">Edit Profile</h1>

        <SuccessModal isOpen={showSuccess} onClose={() => setShowSuccess(false)} />

        <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
          {/* Display Name */}
          <div ref={(el) => { inputRefs.current[0] = el }} className="relative">
            <label className="block text-sm text-slate-300 mb-1">Full Name</label>
            <input
              type="text"
              name="displayName"
              value={formData.displayName}
              onChange={handleChange}
              placeholder="John Doe"
              className="w-full pl-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all duration-200"
            />
          </div>

          {/* Email */}
          <div ref={(el) => { inputRefs.current[1] = el }} className="relative">
            <label className="block text-sm text-slate-300 mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              disabled
              className="w-full pl-4 py-3 bg-slate-700/30 border border-slate-600 rounded-xl text-slate-400 cursor-not-allowed"
            />
          </div>

          {/* Date of Birth */}
          <div ref={(el) => { inputRefs.current[2] = el }} className="relative">
            <label className="block text-sm text-slate-300 mb-1">Date of Birth</label>
            <input
              type="date"
              name="dateOfBirth"
              value={formData.dateOfBirth}
              onChange={handleChange}
              max={new Date().toISOString().split("T")[0]}
              className="w-full pl-4 pr-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder:text-slate-40 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all duration-200"
            />
          </div>

          {/* Gender */}
          <div ref={(el) => { inputRefs.current[3] = el }} className="relative">
            <label className="block text-sm text-slate-300 mb-1">Gender</label>
            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              className="w-full pl-4 pr-8 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all duration-200 appearance-none cursor-pointer"
            >
              <option value="">Select gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
              <option value="prefer-not-to-say">Prefer not to say</option>
            </select>
            <div className="absolute right-5 top-1/2 -translate-y pointer-events-none">
              <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          {/* Phone */}
          <div ref={(el) => { inputRefs.current[4] = el }} className="relative">
            <label className="block text-sm text-slate-300 mb-1">Phone</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+1 (555) 123-4567"
              className="w-full pl-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all duration-200"
            />
          </div>

          {/* Passport */}
          <div ref={(el) => { inputRefs.current[5] = el }} className="relative">
            <label className="block text-sm text-slate-300 mb-1">Passport Number</label>
            <input
              type="text"
              name="passport"
              value={formData.passport}
              onChange={handleChange}
              placeholder="ABC123456"
              className="w-full pl-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all duration-200"
            />
          </div>

          {/* Error */}
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-emerald-500/25"
          >
            {isLoading ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
  )
}
