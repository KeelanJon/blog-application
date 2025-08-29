// server.js
const express = require("express")
const cors = require("cors")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const { Pool } = require("pg")
require("dotenv").config()

const app = express()
const PORT = process.env.PORT || 5000

// Database connection
const pool = new Pool({
  user: process.env.DB_USER || "postgres",
  host: process.env.DB_HOST || "localhost",
  database: process.env.DB_NAME || "blog_db",
  password: process.env.DB_PASSWORD || "password",
  port: process.env.DB_PORT || 5432,
})

// Middleware
app.use(cors())
app.use(express.json())

// Authentication
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"]
  const token = authHeader && authHeader.split(" ")[1] // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: "Access token required" })
  }

  jwt.verify(
    token,
    process.env.JWT_SECRET || "your-secret-key",
    (err, user) => {
      if (err) {
        return res.status(403).json({ error: "Invalid or expired token" })
      }
      req.user = user
      next()
    }
  )
}

// Middleware to check admin privileges
const requireAdmin = (req, res, next) => {
  if (!req.user.is_admin) {
    return res.status(403).json({ error: "Admin privileges required" })
  }
  next()
}

// Test database connection
pool.on("connect", () => {
  console.log("Connected to PostgreSQL database")
})

// Helper function to generate slug from title
const generateSlug = (title) => {
  return title
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .trim()
}

// ====================
// AUTHENTICATION ENDPOINTS
// ====================

// POST /api/auth/login - User login
app.post("/api/auth/login", async (req, res) => {
  try {
    const { username, password } = req.body

    if (!username || !password) {
      return res
        .status(400)
        .json({ error: "Username and password are required" })
    }

    // Find user by username or email
    const result = await pool.query(
      "SELECT * FROM users WHERE username = $1 OR email = $1",
      [username]
    )

    if (result.rows.length === 0) {
      return res.status(401).json({ error: "Invalid credentials" })
    }

    const user = result.rows[0]

    // Check password
    const validPassword = await bcrypt.compare(password, user.password_hash)
    if (!validPassword) {
      return res.status(401).json({ error: "Invalid credentials" })
    }

    // Create JWT token
    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        is_admin: user.is_admin,
      },
      process.env.JWT_SECRET || "your-secret-key",
      { expiresIn: "24h" }
    )

    // Return token and user info (without password)
    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        is_admin: user.is_admin,
      },
    })
  } catch (error) {
    console.error("Login error:", error)
    res.status(500).json({ error: "Login failed" })
  }
})

// ====================
// BLOG ENDPOINTS
// ====================

// GET /api/blogs - Get all blog posts
app.get("/api/blogs", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM blog_posts ORDER BY created_at DESC"
    )
    res.json(result.rows)
  } catch (error) {
    console.error("Error fetching blogs:", error)
    res.status(500).json({ error: "Failed to fetch blog posts" })
  }
})

// GET /api/blogs/:id - Get single blog post by ID
app.get("/api/blogs/:id", async (req, res) => {
  try {
    const { id } = req.params
    const result = await pool.query("SELECT * FROM blog_posts WHERE id = $1", [
      id,
    ])

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Blog post not found" })
    }

    res.json(result.rows[0])
  } catch (error) {
    console.error("Error fetching blog:", error)
    res.status(500).json({ error: "Failed to fetch blog post" })
  }
})

// GET /api/blogs/slug/:slug - Get single blog post by slug
app.get("/api/blogs/slug/:slug", async (req, res) => {
  try {
    const { slug } = req.params
    const result = await pool.query(
      "SELECT * FROM blog_posts WHERE slug = $1",
      [slug]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Blog post not found" })
    }

    res.json(result.rows[0])
  } catch (error) {
    console.error("Error fetching blog by slug:", error)
    res.status(500).json({ error: "Failed to fetch blog post" })
  }
})

// POST /api/blogs - Create new blog post with added authentication protection
app.post("/api/blogs", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const {
      title,
      excerpt,
      content,
      category,
      read_time,
      published = false,
    } = req.body

    // Basic validation
    if (!title || !excerpt || !content || !category) {
      return res.status(400).json({
        error: "Missing required fields: title, excerpt, content, category",
      })
    }

    const slug = generateSlug(title)

    // Check if slug already exists
    const slugCheck = await pool.query(
      "SELECT id FROM blog_posts WHERE slug = $1",
      [slug]
    )
    if (slugCheck.rows.length > 0) {
      return res.status(400).json({
        error: "A blog post with this title already exists",
      })
    }

    const result = await pool.query(
      `INSERT INTO blog_posts (title, slug, excerpt, content, category, read_time, published)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [title, slug, excerpt, content, category, read_time, published]
    )

    res.status(201).json(result.rows[0])
  } catch (error) {
    console.error("Error creating blog:", error)
    res.status(500).json({ error: "Failed to create blog post" })
  }
})

// PATCH /api/blogs/:id - Update blog post by ID
app.patch("/api/blogs/:id", async (req, res) => {
  try {
    const { id } = req.params
    const { title, excerpt, content, category, read_time, published } = req.body

    // Check if blog exists
    const existingBlog = await pool.query(
      "SELECT * FROM blog_posts WHERE id = $1",
      [id]
    )
    if (existingBlog.rows.length === 0) {
      return res.status(404).json({ error: "Blog post not found" })
    }

    // Build update query dynamically
    const updates = []
    const values = []
    let paramCount = 1

    if (title !== undefined) {
      updates.push(`title = $${paramCount}`)
      values.push(title)
      paramCount++

      // Update slug if title changes
      const newSlug = generateSlug(title)
      updates.push(`slug = $${paramCount}`)
      values.push(newSlug)
      paramCount++
    }

    if (excerpt !== undefined) {
      updates.push(`excerpt = $${paramCount}`)
      values.push(excerpt)
      paramCount++
    }

    if (content !== undefined) {
      updates.push(`content = $${paramCount}`)
      values.push(content)
      paramCount++
    }

    if (category !== undefined) {
      updates.push(`category = $${paramCount}`)
      values.push(category)
      paramCount++
    }

    if (read_time !== undefined) {
      updates.push(`read_time = $${paramCount}`)
      values.push(read_time)
      paramCount++
    }

    if (published !== undefined) {
      updates.push(`published = $${paramCount}`)
      values.push(published)
      paramCount++
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: "No fields to update" })
    }

    updates.push(`updated_at = NOW()`)
    values.push(id)

    const query = `UPDATE blog_posts SET ${updates.join(
      ", "
    )} WHERE id = $${paramCount} RETURNING *`
    const result = await pool.query(query, values)

    res.json(result.rows[0])
  } catch (error) {
    console.error("Error updating blog:", error)
    res.status(500).json({ error: "Failed to update blog post" })
  }
})

// PATCH /api/blogs/slug/:slug - Update blog post by slug
app.patch("/api/blogs/slug/:slug", async (req, res) => {
  try {
    const { slug } = req.params

    // Get the blog ID from slug first
    const blogResult = await pool.query(
      "SELECT id FROM blog_posts WHERE slug = $1",
      [slug]
    )
    if (blogResult.rows.length === 0) {
      return res.status(404).json({ error: "Blog post not found" })
    }

    // Update using the ID
    req.params.id = blogResult.rows[0].id

    // Call the PATCH by ID logic (reusing the code above)
    const { title, excerpt, content, category, read_time, published } = req.body
    const id = req.params.id

    const updates = []
    const values = []
    let paramCount = 1

    if (title !== undefined) {
      updates.push(`title = $${paramCount}`)
      values.push(title)
      paramCount++

      const newSlug = generateSlug(title)
      updates.push(`slug = $${paramCount}`)
      values.push(newSlug)
      paramCount++
    }

    if (excerpt !== undefined) {
      updates.push(`excerpt = $${paramCount}`)
      values.push(excerpt)
      paramCount++
    }

    if (content !== undefined) {
      updates.push(`content = $${paramCount}`)
      values.push(content)
      paramCount++
    }

    if (category !== undefined) {
      updates.push(`category = $${paramCount}`)
      values.push(category)
      paramCount++
    }

    if (read_time !== undefined) {
      updates.push(`read_time = $${paramCount}`)
      values.push(read_time)
      paramCount++
    }

    if (published !== undefined) {
      updates.push(`published = $${paramCount}`)
      values.push(published)
      paramCount++
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: "No fields to update" })
    }

    updates.push(`updated_at = NOW()`)
    values.push(id)

    const query = `UPDATE blog_posts SET ${updates.join(
      ", "
    )} WHERE id = $${paramCount} RETURNING *`
    const result = await pool.query(query, values)

    res.json(result.rows[0])
  } catch (error) {
    console.error("Error updating blog by slug:", error)
    res.status(500).json({ error: "Failed to update blog post" })
  }
})

// DELETE /api/blogs/:id - Delete blog post
app.delete("/api/blogs/:id", async (req, res) => {
  try {
    const { id } = req.params

    const result = await pool.query(
      "DELETE FROM blog_posts WHERE id = $1 RETURNING *",
      [id]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Blog post not found" })
    }

    res.json({ message: "Blog post deleted successfully" })
  } catch (error) {
    console.error("Error deleting blog:", error)
    res.status(500).json({ error: "Failed to delete blog post" })
  }
})

// ====================
// HEALTH CHECK
// ====================

app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1")
    res.json({ status: "OK", database: "Connected", timestamp: new Date() })
  } catch (error) {
    res
      .status(500)
      .json({ status: "ERROR", database: "Disconnected", error: error.message })
  }
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found" })
})

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
  console.log(`Health check: http://localhost:${PORT}/api/health`)
})

module.exports = app
