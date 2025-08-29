import React, { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/router"
import ButtonPrimary from "./Buttons"

export default function EditBlogForm() {
  const router = useRouter()
  const { id } = router.query

  const [formData, setFormData] = useState({
    title: "",
    excerpt: "",
    content: "",
    category: "",
    read_time: "",
  })

  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingData, setIsLoadingData] = useState(true)
  const [error, setError] = useState("")

  // Load existing blog data after the page loads
  useEffect(() => {
    if (id) {
      loadBlogData()
    }
  }, [id])

  const loadBlogData = async () => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL
      const response = await fetch(`${API_URL}/api/blogs/${id}`)

      if (response.ok) {
        const blogData = await response.json()
        setFormData({
          title: blogData.title || "",
          excerpt: blogData.excerpt || "",
          content: blogData.content || "",
          category: blogData.category || "",
          read_time: blogData.read_time || "",
        })
      }
    } catch (error) {
      alert("Error loading blog post")
    } finally {
      setIsLoadingData(false)
    }
  }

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
    setError("") // Clear any previous error message

    try {
      // Checking if there is a web token in local storage
      const token = localStorage.getItem("authToken")

      // If no token is found, user is not authenticated
      if (!token) {
        setError(
          "You must be logged in to edit blog posts. Please login first."
        )
        return
      }

      // If user is authentiated, continue with update
      const API_URL = process.env.NEXT_PUBLIC_API_URL
      const response = await fetch(`${API_URL}/api/blogs/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`, // Add auth header
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        alert("Blog post updated successfully!")

        // router.push('/blogs')
      }
    } catch (error) {
      // alert("Error updating blog post")
      setError("Error updating blog post")
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async () => {
    setError("") // Clear any previous error message

    // Checking if there is a web token in local storage
    const token = localStorage.getItem("authToken")

    // If no token is found, user is not authenticated
    if (!token) {
      setError("You must be logged in to edit blog posts. Please login first.")
      return
    }

    // Confirm deletion
    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${formData.title}"? This action cannot be undone.`
    )

    if (!confirmDelete) return

    setIsLoading(true)

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
      const response = await fetch(`${API_URL}/api/blogs/${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        alert(`Blog post "${formData.title}" deleted successfully!`)
        // Redirect to blog list after deletion
        router.push("/")
      } else {
        const errorData = await response.json()
        alert(`Error: ${errorData.error || "Failed to delete blog post"}`)
      }
    } catch (error) {
      alert("Network error: " + error.message)
    } finally {
      setIsLoading(false)
    }
  }

  // Show loading spinner while fetching blog data
  if (isLoadingData) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="text-center text-foreground">Loading blog post...</div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center space-x-2 text-sm text-foreground/60 mb-8">
        <Link href="/" className="hover:text-foreground">
          Blogs
        </Link>
        <span>/</span>
        <span className="text-foreground">Edit</span>
      </nav>

      {/* Header */}
      <h1 className="text-2xl font-bold text-foreground mb-6">
        Edit Blog Post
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

        {/* Category */}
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

        <div>
          <label
            htmlFor="title"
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
            required
            className="w-full px-3 py-2 bg-background border border-foreground/30 rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/50"
            placeholder="Enter estimated reading time..."
          />
        </div>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div className="flex gap-3">
            <ButtonPrimary>
              <Link href="/" className="...">
                Cancel
              </Link>
            </ButtonPrimary>
            <ButtonPrimary type="submit" disabled={isLoading} className="...">
              {isLoading ? "Updating..." : "Update Post"}
            </ButtonPrimary>
          </div>
          <button
            type="button"
            onClick={handleDelete}
            disabled={isLoading}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isLoading ? "Deleting..." : "Delete Post"}
          </button>
        </div>
      </form>
    </div>
  )
}
