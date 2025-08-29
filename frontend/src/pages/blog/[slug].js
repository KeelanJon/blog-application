import { useRouter } from "next/router"
import ButtonPrimary from "@/components/Buttons"
import Link from "next/link"

export default function BlogPage({ post, error }) {
  // console.log(post)
  const router = useRouter()

  let userAuthenticated = true

  // --- Blog Post Data ---
  const blogID = 1

  // Handle error (blog post not found)
  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-foreground mb-4">
            Blog Post Not Found
          </h1>
          <p className="text-foreground/70 mb-6">{error}</p>
          <Link
            href="/"
            className="inline-flex items-center px-6 py-3 bg-foreground text-background rounded-lg hover:bg-foreground/90"
          >
            ← Back to Blog
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center space-x-2 text-sm text-foreground/60 mb-8">
        <Link href="/blog" className="hover:text-foreground transition-colors">
          Blog
        </Link>
        <span>/</span>
        <span className="text-foreground">{post.title}</span>
      </nav>

      {/* Blog Post Header */}
      <header className="mb-8">
        {/* Category & Date */}
        <div className="flex items-center gap-4 text-sm text-foreground/60 mb-4">
          <span className="px-3 py-1 bg-foreground/10 rounded-full text-foreground/80 font-medium">
            {post.category}
          </span>
          <time dateTime={post.created_at}>
            {new Date(post.created_at).toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </time>
          {post.read_time && (
            <>
              <span>•</span>
              <span>{post.read_time}</span>
            </>
          )}
        </div>

        {/* Title */}
        <h1 className="text-4xl font-bold text-foreground mb-4 leading-tight">
          {post.title}
        </h1>

        {/* Featured Image, currently filler */}
        <div className="bg-foreground h-48 sm:h-[450px] w-full my-6"></div>

        {/* Excerpt */}
        <p className="text-xl text-foreground/70 leading-relaxed">
          {post.excerpt}
        </p>
      </header>

      {/* Blog Post Content */}
      <article className="prose prose-lg max-w-none">
        <div className="text-foreground/90 leading-relaxed whitespace-pre-line">
          {post.content}
        </div>
      </article>

      {/* Navigation Footer */}
      <footer className="mt-12 pt-8 border-t border-foreground/20">
        <div className="flex justify-between items-center">
          <Link
            href="/"
            className="inline-flex items-center text-foreground/70 hover:text-foreground transition-colors"
          >
            <svg
              className="w-4 h-4 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to Blog
          </Link>

          <div className="flex items-center gap-4">
            {/* Edit Button */}
            <Link
              href={`/blog/edit/${post.id}`}
              className="inline-flex items-center px-4 py-2 bg-foreground text-background rounded-lg hover:bg-foreground/90 transition-colors text-sm font-medium"
            >
              <svg
                className="w-4 h-4 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
              Edit Post
            </Link>

            <div className="text-sm text-foreground/60">
              Published on{" "}
              {new Date(post.created_at).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

// --- Fetch the blog data based on the slug ---
export async function getServerSideProps({ params }) {
  const { slug } = params

  try {
    const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
    const response = await fetch(`${API_URL}/api/blogs/slug/${slug}`)

    if (response.ok) {
      const post = await response.json()
      return {
        props: {
          post,
        },
      }
    } else if (response.status === 404) {
      return {
        props: {
          error: "Blog post not found",
        },
      }
    } else {
      throw new Error("Failed to fetch blog post")
    }
  } catch (error) {
    console.error("Error fetching blog post:", error)
    return {
      props: {
        error: "Failed to load blog post. Please try again later.",
      },
    }
  }
}
