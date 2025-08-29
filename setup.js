// scripts/setup.js - Cross-platform setup script
const { execSync, spawn } = require("child_process")
const fs = require("fs")
const path = require("path")
const os = require("os")

// Colors for console output
const colors = {
  reset: "\x1b[0m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  red: "\x1b[31m",
  cyan: "\x1b[36m",
}

const print = {
  success: (msg) => console.log(`${colors.green}✅ ${msg}${colors.reset}`),
  warning: (msg) => console.log(`${colors.yellow}⚠️  ${msg}${colors.reset}`),
  error: (msg) => console.log(`${colors.red}❌ ${msg}${colors.reset}`),
  info: (msg) => console.log(`${colors.cyan}ℹ️  ${msg}${colors.reset}`),
  header: (msg) => console.log(`\n${colors.cyan}${msg}${colors.reset}\n`),
}

// Check if command exists
function commandExists(command) {
  try {
    execSync(`${command} --version`, { stdio: "ignore" })
    return true
  } catch {
    return false
  }
}

// Run command and return output
function getCommandOutput(command) {
  try {
    return execSync(command, { encoding: "utf8" }).trim()
  } catch {
    return null
  }
}

// Main setup function
async function setupProject() {
  console.log("🚀 Blog Application Setup Script")
  console.log("=================================\n")

  // Check prerequisites
  print.header("🔍 Checking prerequisites...")

  // Check Node.js
  if (commandExists("node")) {
    const nodeVersion = getCommandOutput("node --version")
    print.success(`Node.js found: ${nodeVersion}`)
  } else {
    print.error("Node.js is not installed!")
    console.log("Please install Node.js v16 or higher from https://nodejs.org/")
    process.exit(1)
  }

  // Check npm
  if (commandExists("npm")) {
    const npmVersion = getCommandOutput("npm --version")
    print.success(`npm found: v${npmVersion}`)
  } else {
    print.error("npm is not installed!")
    process.exit(1)
  }

  // Check PostgreSQL
  if (commandExists("psql")) {
    const pgVersion = getCommandOutput("psql --version")
    print.success(`PostgreSQL found: ${pgVersion}`)
  } else {
    print.error("PostgreSQL is not installed!")
    console.log(
      "Please install PostgreSQL from https://postgresql.org/download/"
    )
    console.log("Or install via package manager:")
    console.log("  macOS: brew install postgresql")
    console.log("  Ubuntu: sudo apt install postgresql postgresql-contrib")
    console.log("  Windows: Download from postgresql.org")
    process.exit(1)
  }

  print.success("All prerequisites met!\n")

  // Check project structure
  print.header("📁 Checking project structure...")

  const rootDir = process.cwd()
  const backendDir = path.join(rootDir, "backend")
  const frontendDir = path.join(rootDir, "frontend")

  if (!fs.existsSync(backendDir)) {
    print.error(`Backend directory not found at ${backendDir}`)
    console.log(
      "Please make sure you're running this script from the project root"
    )
    process.exit(1)
  }

  if (!fs.existsSync(frontendDir)) {
    print.error(`Frontend directory not found at ${frontendDir}`)
    console.log(
      "Please make sure you're running this script from the project root"
    )
    process.exit(1)
  }

  print.success("Project structure verified")

  // Backend setup
  print.header("🔧 Setting up backend...")
  process.chdir(backendDir)

  print.info("Installing backend dependencies...")
  try {
    execSync("npm install", { stdio: "inherit" })
    print.success("Backend dependencies installed")
  } catch (error) {
    print.error("Failed to install backend dependencies")
    process.exit(1)
  }

  // Check for .env file
  const envPath = path.join(backendDir, ".env")
  if (!fs.existsSync(envPath)) {
    print.warning(".env file not found in backend directory")
    print.info("Creating example .env file...")

    const envContent = `# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=blog_db
DB_USER=postgres
DB_PASSWORD=your_postgres_password_here

# Server Configuration
PORT=5000
NODE_ENV=development

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-make-it-long-and-random-${Date.now()}

# CORS Configuration
ALLOWED_ORIGINS=http://localhost:3000`

    fs.writeFileSync(envPath, envContent)

    print.warning(
      "Please update the .env file with your PostgreSQL password before continuing"
    )
    console.log(`Edit: ${envPath}\n`)

    // Wait for user input
    await new Promise((resolve) => {
      process.stdout.write("Press Enter when you've updated the .env file...")
      process.stdin.once("data", resolve)
    })
  }

  print.success("Backend setup complete")

  // Frontend setup
  print.header("🎨 Setting up frontend...")
  process.chdir(frontendDir)

  print.info("Installing frontend dependencies...")
  try {
    execSync("npm install", { stdio: "inherit" })
    print.success("Frontend dependencies installed")
  } catch (error) {
    print.error("Failed to install frontend dependencies")
    process.exit(1)
  }

  // Check for .env.local file
  const frontendEnvPath = path.join(frontendDir, ".env.local")
  if (!fs.existsSync(frontendEnvPath)) {
    print.info("Creating frontend .env.local file...")

    const frontendEnvContent = `# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:5000`

    fs.writeFileSync(frontendEnvPath, frontendEnvContent)
    print.success("Frontend .env.local created")
  }

  print.success("Frontend setup complete")

  // Database setup
  print.header("🗃️  Setting up database...")
  process.chdir(backendDir)

  print.info("Running database setup script...")
  try {
    execSync("npm run db:setup", { stdio: "inherit" })
    print.success("Database setup complete")
  } catch (error) {
    print.error("Database setup failed")
    console.log(
      "Please check your PostgreSQL installation and .env configuration"
    )
    process.exit(1)
  }

  // Success message
  print.header("🎉 Setup Complete!")
  console.log("==================\n")
  print.success("Your blog application is ready to run!\n")

  console.log("📋 Next steps:\n")
  console.log("1. Start the backend server:")
  console.log("   cd backend")
  console.log("   npm run dev\n")
  console.log("2. In a new terminal, start the frontend:")
  console.log("   cd frontend")
  console.log("   npm run dev\n")
  console.log("3. Open your browser to: http://localhost:3000\n")

  console.log("🔑 Default login credentials:")
  console.log("   Username: admin")
  console.log("   Password: admin123\n")

  print.success("Happy blogging! 🚀")
}

// Run setup
setupProject().catch((error) => {
  print.error(`Setup failed: ${error.message}`)
  process.exit(1)
})
