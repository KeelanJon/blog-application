// components/LoginForm.js
import React, { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/router"

export default function LoginForm() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  })

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  // Check if user is already logged in
  useEffect(() => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("authToken")
      if (token) {
        // User already logged in, redirect to blog
        router.push("/")
      }
    }
  }, [router])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    setError("") // Clear previous errors

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        const data = await response.json()

        // Store token in localStorage
        localStorage.setItem("authToken", data.token)

        // Store user info (optional)
        localStorage.setItem("user", JSON.stringify(data.user))

        // Show success message
        alert(`Welcome back, ${data.user.username}!`)

        // Redirect to blog or intended page
        const redirectTo = router.query.redirect || "/"
        router.push(redirectTo)
      } else {
        const errorData = await response.json()

        // Handle specific error cases
        if (response.status === 401) {
          setError("Invalid username or password. Please try again.")
        } else {
          setError(errorData.error || "Login failed. Please try again.")
        }
      }
    } catch (error) {
      setError("Network error: Unable to connect to server. Please try again.")
      console.error("Login error:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Welcome Back
          </h1>
          <p className="text-foreground/70">Sign in to your admin account</p>
        </div>

        {/* Login Form */}
        <div className="bg-background border border-foreground/20 rounded-lg p-8 shadow-lg">
          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
              <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Username Field */}
            <div>
              <label
                htmlFor="username"
                className="block text-sm font-medium text-foreground mb-2"
              >
                Username or Email
              </label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-3 bg-background border border-foreground/30 rounded-md text-foreground placeholder-foreground/50 focus:outline-none focus:ring-2 focus:ring-foreground/50 focus:border-transparent transition-colors"
                placeholder="Enter your username or email"
                disabled={isLoading}
              />
            </div>

            {/* Password Field */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-foreground mb-2"
              >
                Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-3 bg-background border border-foreground/30 rounded-md text-foreground placeholder-foreground/50 focus:outline-none focus:ring-2 focus:ring-foreground/50 focus:border-transparent transition-colors"
                placeholder="Enter your password"
                disabled={isLoading}
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full px-4 py-3 bg-foreground text-background rounded-md font-medium transition-all duration-200 hover:bg-foreground/90 focus:outline-none focus:ring-2 focus:ring-foreground/50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Signing In..." : "Sign In"}
            </button>
          </form>

          {/* Demo Credentials */}
          <div className="mt-6 p-4 bg-foreground/5 border border-foreground/10 rounded-lg">
            <p className="text-sm text-foreground/70 font-medium mb-2">
              Demo Credentials:
            </p>
            <p className="text-sm text-foreground/60">
              <strong>Username:</strong> admin
              <br />
              <strong>Password:</strong> admin123
            </p>
          </div>

          {/* Back Link */}
          <div className="mt-6 text-center">
            <Link
              href="/"
              className="text-sm text-foreground/70 hover:text-foreground transition-colors"
            >
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
