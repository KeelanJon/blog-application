import React, { useState } from "react"
import Link from "next/link"

export default function NewBlogForm() {
  const [formData, setFormData] = useState({
    title: "",
    excerpt: "",
    content: "",
    category: "",
    read_time: "",
  })

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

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

      // Get token from localStorage
      const token = localStorage.getItem("authToken")

      if (!token) {
        setError(
          "You must be logged in to create blog posts. Please login first."
        )
        return
      }

      const response = await fetch(`${API_URL}/api/blogs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`, // Add auth header
        },
        body: JSON.stringify({
          ...formData,
          published: true, // Auto-publish new posts
        }),
      })

      if (response.ok) {
        const newPost = await response.json()
        // Reset form on success
        setFormData({
          title: "",
          excerpt: "",
          content: "",
          category: "",
          read_time: "",
        })
        alert(`Blog post "${newPost.title}" created successfully!`)
        // Optionally redirect to the new post or blog list
        // window.location.href = '/blogs'
      } else {
        const errorData = await response.json()

        // Handle specific error cases
        if (response.status === 401) {
          setError("Authentication failed. Please login again.")
          // Optionally redirect to login page
          // window.location.href = '/login'
        } else if (response.status === 403) {
          setError(
            "You do not have permission to create blog posts. Admin access required."
          )
        } else {
          setError(errorData.error || "Failed to create blog post")
        }
      }
    } catch (error) {
      setError("Network error: Unable to connect to server. Please try again.")
      console.error("Network error:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center space-x-2 text-sm text-foreground/60 mb-8">
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>
        <span>/</span>
        <span className="text-foreground">New</span>
      </nav>

      {/* Header */}
      <h1 className="text-2xl font-bold text-foreground mb-6">
        Create New Blog Post
      </h1>

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
          <p className="text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title */}
        <div>
          <label
            htmlFor="title"
            className="block text-sm font-medium text-foreground mb-2"
          >
            Title
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            required
            className="w-full px-3 py-2 bg-background border border-foreground/30 rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/50"
            placeholder="Enter blog title..."
          />
        </div>

        {/* Read Time */}
        <div>
          <label
            htmlFor="read_time"
            className="block text-sm font-medium text-foreground mb-2"
          >
            Read Time
          </label>
          <input
            type="text"
            id="read_time"
            name="read_time"
            value={formData.read_time}
            onChange={handleInputChange}
            className="w-full px-3 py-2 bg-background border border-foreground/30 rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/50"
            placeholder="e.g., 5 min read"
          />
        </div>
        <div>
          <label
            htmlFor="category"
            className="block text-sm font-medium text-foreground mb-2"
          >
            Category
          </label>
          <select
            id="category"
            name="category"
            value={formData.category}
            onChange={handleInputChange}
            required
            className="w-full px-3 py-2 bg-background border border-foreground/30 rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/50"
          >
            <option value="">Select category</option>
            <option value="Tutorial">Tutorial</option>
            <option value="CSS">CSS</option>
            <option value="React">React</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {/* Excerpt */}
        <div>
          <label
            htmlFor="excerpt"
            className="block text-sm font-medium text-foreground mb-2"
          >
            Excerpt
          </label>
          <textarea
            id="excerpt"
            name="excerpt"
            value={formData.excerpt}
            onChange={handleInputChange}
            required
            rows={3}
            className="w-full px-3 py-2 bg-background border border-foreground/30 rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/50"
            placeholder="Brief description..."
          />
        </div>

        {/* Content */}
        <div>
          <label
            htmlFor="content"
            className="block text-sm font-medium text-foreground mb-2"
          >
            Content
          </label>
          <textarea
            id="content"
            name="content"
            value={formData.content}
            onChange={handleInputChange}
            required
            rows={8}
            className="w-full px-3 py-2 bg-background border border-foreground/30 rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/50"
            placeholder="Write your blog content..."
          />
        </div>

        {/* Buttons */}
        <div className="flex gap-4">
          <Link
            href="/blogs"
            className="px-4 py-2 border border-foreground/20 bg-background text-foreground rounded-md hover:bg-foreground/5"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isLoading}
            className="px-4 py-2 bg-foreground text-background rounded-md hover:bg-foreground/90 disabled:opacity-50"
          >
            {isLoading ? "Creating..." : "Create Post"}
          </button>
        </div>
      </form>
    </div>
  )
}
