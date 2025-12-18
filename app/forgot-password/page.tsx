// app/forgot-password/page.tsx

"use client"

import { useState, useRef, useLayoutEffect } from "react"
import { Mail, AlertCircle, ArrowLeft, CheckCircle } from "lucide-react"
import Link from "next/link"
import { auth } from "@/lib/firebase"
import { sendPasswordResetEmail } from "firebase/auth"
import Image from "next/image"
import gsap from "gsap"
import { validateEmail } from "@/lib/email-validator"

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Animation refs
  const containerRef = useRef(null)
  const formRef = useRef(null)
  const logoRef = useRef(null)
  const imageRef = useRef(null)

  // Initial animation
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set([logoRef.current, formRef.current], { opacity: 0, y: 30 })
      gsap.from(imageRef.current, { opacity: 0, x: 100, duration: 1, ease: "power3.out" })

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } })
      tl.to(logoRef.current, { opacity: 1, y: 0, duration: 0.6 })
        .to(formRef.current, { opacity: 1, y: 0, duration: 0.6 }, "-=0.3")
    }, containerRef)

    return () => ctx.revert()
  }, [])

  const shakeForm = () => {
    gsap.to(formRef.current, {
      keyframes: [
        { x: -10, duration: 0.08 },
        { x: 10, duration: 0.08 },
        { x: -10, duration: 0.08 },
        { x: 10, duration: 0.08 },
        { x: 0, duration: 0.08 },
      ],
      ease: "power2.out",
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess(false)

    // Validate email
    const emailValidation = validateEmail(email)
    if (!emailValidation.isValid) {
      setError(emailValidation.error || "Invalid email address")
      shakeForm()
      return
    }

    setIsSubmitting(true)

    try {
      await sendPasswordResetEmail(auth, email)
      setSuccess(true)
      
      // Success animation
      gsap.to(formRef.current, {
        scale: 1.02,
        duration: 0.2,
        yoyo: true,
        repeat: 1,
        ease: "power2.inOut",
      })
    } catch (error: any) {
      console.error("Password reset error:", error)
      
      switch (error.code) {
        case "auth/user-not-found":
          setError("No account found with this email address")
          break
        case "auth/invalid-email":
          setError("Invalid email address")
          break
        case "auth/too-many-requests":
          setError("Too many requests. Please try again later")
          break
        default:
          setError("Failed to send reset email. Please try again")
      }
      shakeForm()
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div ref={containerRef} className="min-h-screen flex">
      {/* Left Side - Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-6 sm:p-8 lg:p-12 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
        {/* Animated background orbs */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />

        <div className="w-full max-w-md relative z-10">
          {/* Logo */}
          <div ref={logoRef} className="flex items-center justify-center gap-3 mb-8">
            <img src="/plane.png" alt="Skyrithm Logo" className="w-10 h-10" />
            <span className="text-2xl font-bold text-emerald-400">Skyrithm</span>
          </div>

          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
              Reset Password
            </h1>
            <p className="text-slate-400">
              Enter your email to receive a password reset link
            </p>
          </div>

          {/* Form Card */}
          <form
            ref={formRef}
            onSubmit={handleSubmit}
            className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6 sm:p-8"
          >
            {/* Success Message */}
            {success && (
              <div className="mb-5 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-emerald-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm text-emerald-400 font-medium mb-1">
                    Password reset email sent!
                  </p>
                  <p className="text-xs text-emerald-400/80">
                    Check your inbox for instructions to reset your password
                  </p>
                </div>
              </div>
            )}

            {/* Error Alert */}
            {error && (
              <div className="mb-5 p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-red-400">{error}</p>
              </div>
            )}

            {/* Email Field */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    setError("")
                    setSuccess(false)
                  }}
                  placeholder="your@email.com"
                  className="w-full pl-12 pr-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 transition-all duration-200"
                  disabled={isSubmitting}
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-emerald-500/25 mb-4"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Sending...
                </span>
              ) : (
                "Send Reset Link"
              )}
            </button>

            {/* Back to Login */}
            <Link
              href="/login"
              className="flex items-center justify-center gap-2 text-sm text-slate-400 hover:text-emerald-400 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Login
            </Link>
          </form>

          {/* Additional Help */}
          <div className="mt-6 text-center text-sm text-slate-400">
            <p>
              Didn't receive the email?{" "}
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors disabled:opacity-50"
              >
                Resend
              </button>
            </p>
          </div>
        </div>
      </div>

      {/* Right Side - Image Panel */}
      <div ref={imageRef} className="hidden lg:block lg:w-1/2 relative">
        <Image src="/airport1.jpg" alt="Travel" fill className="object-cover" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/50 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-12">
          <h2 className="text-4xl font-bold text-white mb-4">Secure Your Account</h2>
          <p className="text-lg text-slate-300 max-w-md">
            We'll send you a secure link to reset your password and regain access to your account.
          </p>
        </div>
      </div>
    </div>
  )
}