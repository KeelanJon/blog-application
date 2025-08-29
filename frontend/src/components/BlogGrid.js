// BlogGrid.jsx
"use client"
import Link from "next/link"
import blogPostsData from "@/data/blogPosts"
import { useState, useEffect } from "react"

// Sample blog data - replace with actual data source
const blogPosts = blogPostsData

function BlogCard({ post }) {
  return (
    <Link href={`/blog/${post.slug}`} className="group">
      <article className="h-full p-6 bg-background border border-foreground/20 rounded-lg transition-all duration-200 hover:border-foreground/30 hover:shadow-md">
        {/* Category and Date */}
        <div className="flex items-center justify-between text-sm text-foreground/60 mb-3">
          <span className="px-2 py-1 bg-foreground/10 rounded text-foreground/80 font-medium">
            {post.category}
          </span>
          <time dateTime={post.created_at}>
            {new Date(post.created_at).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </time>
        </div>

        {/* Title */}
        <h3 className="text-xl font-semibold text-foreground mb-3 group-hover:text-foreground/80 transition-colors duration-200">
          {post.title}
        </h3>

        {/* Excerpt */}
        <p className="text-foreground/70 mb-4 line-clamp-3 leading-relaxed">
          {post.excerpt}
        </p>

        {/* Read time and arrow */}
        <div className="flex items-center justify-between text-sm text-foreground/60">
          <span>{post.read_time}</span>
          <svg
            className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17 8l4 4m0 0l-4 4m4-4H3"
            />
          </svg>
        </div>
      </article>
    </Link>
  )
}

export default function BlogGrid() {
  const [blogs, setBlogs] = useState([])
  const [loading, setLoading] = useState(true)

  /* --- Utilise useEffect to get data from within component for ease --- */

  useEffect(() => {
    async function fetchBlogs() {
      console.log("Getting blogs")
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
      const response = await fetch(`${API_URL}/api/blogs`)

      if (response.ok) {
        const data = await response.json()
        setBlogs(data)
      }

      try {
      } catch (error) {
        console.error("Error fetching blogs:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchBlogs()
  }, [])

  if (loading) return <div>Loading...</div>

  // If no blogs, show a message
  if (blogs.length === 0) {
    return (
      <section className="py-8">
        <div className="max-w-4xl mx-auto px-4 py-8 text-center">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            Latest Articles
          </h2>
          <p className="text-foreground/70">
            No blog posts found. Check your API connection.
          </p>
        </div>
      </section>
    )
  }

  return (
    <section className="py-8">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            Latest Articles
          </h2>
          <p className="text-lg text-foreground/70 max-w-2xl mx-auto">
            Insights, tutorials, and updates from our team on web development,
            design, and technology.
          </p>
        </div>

        {/* Blog Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {blogs.map((post) => (
            <BlogCard key={post.id} post={post} />
          ))}
        </div>
      </div>
    </section>
  )
}
