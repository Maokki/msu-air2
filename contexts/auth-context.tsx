// contexts/auth-context.tsx
// ⭐ ADDED: changePassword function for logged-in users

"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import {
  type User as FirebaseUser,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
  sendPasswordResetEmail,
  updatePassword, // ⭐ NEW IMPORT
  EmailAuthProvider, // ⭐ NEW IMPORT
  reauthenticateWithCredential, // ⭐ NEW IMPORT
} from "firebase/auth"
import { auth } from "@/lib/firebase"
import { createUser, getUserById } from "@/lib/firestore"
import type { User } from "@/lib/types"
import { validateEmail } from "@/lib/email-validator"

interface AuthContextType {
  user: FirebaseUser | null
  userProfile: User | null
  loading: boolean
  isAdmin: boolean
  signUp: (email: string, password: string, name: string, dateOfBirth?: string, gender?: string) => Promise<void>
  login: (email: string, password: string) => Promise<void>
  loginWithGoogle: () => Promise<void>
  logout: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
  changePassword: (currentPassword: string, newPassword: string) => Promise<void> // ⭐ NEW FUNCTION
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null)
  const [userProfile, setUserProfile] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser)
      
      if (firebaseUser) {
        try {
          console.log("🔍 Fetching user profile for:", firebaseUser.uid)
          await new Promise(resolve => setTimeout(resolve, 1000))
          
          const profile = await getUserById(firebaseUser.uid)
          
          if (profile) {
            console.log("✅ User profile found")
            setUserProfile(profile)
          } else {
            console.log("⚠️ User profile not found, creating new one...")
            
            const newProfile: Omit<User, "id" | "createdAt" | "updatedAt"> = {
              email: firebaseUser.email || "",
              displayName: firebaseUser.displayName || "",
              photoURL: firebaseUser.photoURL || "",
              role: "user",
            }
            
            let attempts = 0
            const maxAttempts = 3
            
            while (attempts < maxAttempts) {
              try {
                await createUser(firebaseUser.uid, newProfile)
                console.log("✅ User profile created successfully")
                
                const createdProfile = await getUserById(firebaseUser.uid)
                setUserProfile(createdProfile)
                break
                
              } catch (createError: any) {
                attempts++
                console.error(`❌ Attempt ${attempts} failed:`, createError.code)
                
                if (attempts < maxAttempts) {
                  const delay = 1000 * attempts
                  console.log(`⏳ Retrying in ${delay}ms...`)
                  await new Promise(resolve => setTimeout(resolve, delay))
                } else {
                  console.error("❌ Max attempts reached. Profile creation failed.")
                }
              }
            }
          }
        } catch (error: any) {
          console.error("❌ Error in onAuthStateChanged:", error.code, error.message)
        }
      } else {
        setUserProfile(null)
      }
      
      setLoading(false)
    })

    return unsubscribe
  }, [])

  const signUp = async (email: string, password: string, name: string, dateOfBirth?: string, gender?: string) => {
    try {
      console.log("🚀 Starting sign up process...")
      
      const emailValidation = validateEmail(email)
      if (!emailValidation.isValid) {
        throw new Error(emailValidation.error || "Invalid email address")
      }
      
      const userCredential = await createUserWithEmailAndPassword(auth, email, password)
      console.log("✅ Auth user created:", userCredential.user.uid)

      await updateProfile(userCredential.user, { displayName: name })
      console.log("✅ Profile updated")

      await new Promise(resolve => setTimeout(resolve, 1000))

      console.log("📝 Creating Firestore document...")
      
      await createUser(userCredential.user.uid, {
        email,
        displayName: name,
        dateOfBirth: dateOfBirth || "",
        gender: gender as "male" | "female" | "other" | "prefer-not-to-say" | undefined,
        role: "user",
      })
      
      console.log("✅ Firestore document created successfully!")
    } catch (error: any) {
      console.error("❌ Sign up error:", error.code, error.message)
      throw error
    }
  }

  const login = async (email: string, password: string) => {
    const emailValidation = validateEmail(email)
    if (!emailValidation.isValid) {
      throw new Error(emailValidation.error || "Invalid email address")
    }
    
    await signInWithEmailAndPassword(auth, email, password)
  }

  const logout = async () => {
    try {
      console.log("🚪 Logging out...")
      await signOut(auth)
      console.log("✅ Signed out successfully")
      
      setUser(null)
      setUserProfile(null)
      
      setTimeout(() => {
        window.location.href = "/login"
      }, 100)
    } catch (error) {
      console.error("❌ Logout error:", error)
      window.location.href = "/login"
    }
  }

  const loginWithGoogle = async () => {
    try {
      console.log("🔵 Starting Google sign-in...")
      
      const provider = new GoogleAuthProvider()
      provider.setCustomParameters({
        prompt: 'select_account'
      })
      
      const result = await signInWithPopup(auth, provider)
      console.log("✅ Google authentication successful:", result.user.email)

      await new Promise(resolve => setTimeout(resolve, 1500))
      
      console.log("✅ Google sign-in flow complete")
      
    } catch (error: any) {
      console.error("❌ Google login error:", error.code, error.message)
      
      if (error.code === 'auth/popup-closed-by-user') {
        throw new Error("Sign-in cancelled. Please try again.")
      } else if (error.code === 'auth/popup-blocked') {
        throw new Error("Pop-up was blocked. Please allow pop-ups for this site.")
      } else if (error.code === 'auth/cancelled-popup-request') {
        throw new Error("Another sign-in popup is open. Please close it first.")
      }
      
      throw error
    }
  }

  const resetPassword = async (email: string) => {
    try {
      console.log("📧 Sending password reset email to:", email)
      
      const emailValidation = validateEmail(email)
      if (!emailValidation.isValid) {
        throw new Error(emailValidation.error || "Invalid email address")
      }
      
      await sendPasswordResetEmail(auth, email)
      console.log("✅ Password reset email sent successfully")
    } catch (error: any) {
      console.error("❌ Password reset error:", error.code, error.message)
      throw error
    }
  }

  // ⭐ NEW FUNCTION - Change Password for Logged-In Users
  const changePassword = async (currentPassword: string, newPassword: string) => {
    try {
      if (!user || !user.email) {
        throw new Error("No user logged in")
      }

      console.log("🔐 Starting password change process...")

      // Step 1: Re-authenticate user with current password
      // This is required by Firebase for sensitive operations
      const credential = EmailAuthProvider.credential(user.email, currentPassword)
      
      console.log("🔑 Re-authenticating user...")
      await reauthenticateWithCredential(user, credential)
      console.log("✅ Re-authentication successful")

      // Step 2: Update to new password
      console.log("🔄 Updating password...")
      await updatePassword(user, newPassword)
      console.log("✅ Password updated successfully")

    } catch (error: any) {
      console.error("❌ Change password error:", error.code, error.message)
      
      // Provide better error messages
      if (error.code === 'auth/wrong-password') {
        throw new Error("Current password is incorrect")
      } else if (error.code === 'auth/weak-password') {
        throw new Error("New password is too weak. Must be at least 6 characters")
      } else if (error.code === 'auth/requires-recent-login') {
        throw new Error("For security, please log out and log back in before changing your password")
      }
      
      throw error
    }
  }

  const isAdmin = userProfile?.role === "admin"

  const value = {
    user,
    userProfile,
    loading,
    isAdmin,
    signUp,
    login,
    logout,
    loginWithGoogle,
    resetPassword,
    changePassword, // ⭐ ADD TO CONTEXT VALUE
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}