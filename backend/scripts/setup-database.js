// scripts/setup-database.js
const { Pool } = require("pg")
const fs = require("fs")
const path = require("path")
require("dotenv").config()

// Database connection for initial setup
const setupPool = new Pool({
  user: process.env.DB_USER || "postgres",
  host: process.env.DB_HOST || "localhost",
  database: "postgres",
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT || 5432,
})

// Database connection for the blog database
const blogPool = new Pool({
  user: process.env.DB_USER || "postgres",
  host: process.env.DB_HOST || "localhost",
  database: process.env.DB_NAME || "blog_db",
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT || 5432,
})

async function setupDatabase() {
  const dbName = process.env.DB_NAME || "blog_db"

  try {
    console.log("🚀 Setting up database...\n")

    // Step 1: Create database if it doesn't exist
    console.log("📦 Checking database...")
    const result = await setupPool.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [dbName]
    )

    if (result.rows.length === 0) {
      await setupPool.query(`CREATE DATABASE ${dbName}`)
      console.log("✅ Database created!")
    } else {
      console.log("✅ Database already exists!")
    }

    await setupPool.end()

    // Step 2: Run schema
    console.log("📋 Setting up tables...")
    const schemaPath = path.join(__dirname, "..", "simple-schema.sql")
    const schema = fs.readFileSync(schemaPath, "utf8")

    // Execute schema
    await blogPool.query(schema)
    console.log("✅ Tables created!")

    // Step 3: Test connection
    console.log("🔍 Testing connection...")
    const testResult = await blogPool.query(
      "SELECT COUNT(*) as count FROM blog_posts"
    )
    const userResult = await blogPool.query(
      "SELECT username, is_admin FROM users WHERE is_admin = true"
    )

    console.log(
      `✅ Connection successful! Found ${testResult.rows[0].count} blog posts.`
    )
    if (userResult.rows.length > 0) {
      console.log(`👤 Admin user ready: ${userResult.rows[0].username}`)
      console.log("🔑 Default login: admin / admin123")
    }

    await blogPool.end()

    console.log("\n🎉 Database setup completed!")
    console.log("🚀 Run your server: npm run dev")
  } catch (error) {
    console.error("❌ Setup failed:", error.message)
    process.exit(1)
  }
}

// Run setup
setupDatabase()
