# Blog Application

A modern, full-stack blog application built with Next.js and Express.js, featuring JWT authentication and a clean, minimal design.

Built by [KeelanJon](https://keelanjon.com)
Email: info@keelsdesign.co.uk

## Features

- 📝 **Blog Management**: Create, edit, delete, and view blog posts
- 🔐 **JWT Authentication**: Secure login system with admin privileges
- 🎨 **Modern UI**: Clean design with light/dark theme support using Tailwind CSS
- 📱 **Responsive**: Mobile-friendly design that works on all devices
- 🚀 **Fast**: Server-side rendering with Next.js for optimal performance
- 🗃️ **PostgreSQL**: Reliable database with proper indexing and relationships

## Tech Stack

### Frontend

- **Next.js 13+** (Pages Router)
- **React 18**
- **Tailwind CSS**

### Backend

- **Node.js**
- **Express.js**
- **PostgreSQL**
- **JWT Authentication**
- **bcryptjs** for password hashing

## Project Structure

```text
blog-application/
├── backend/         # Express.js backend server
├── frontend/        # Next.js frontend application
├── .gitignore       # Git ignore rules
├── package.json     # Root package.json (scripts & setup)
├── README.md        # Project documentation
└── setup.js         # Automated setup script
```

## Quick Start

### Prerequisites

- **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- **PostgreSQL** (v12 or higher) - [Download here](https://postgresql.org/download/)

### Setup

```bash
# Clone the repository
git clone <https://github.com/KeelanJon/blog-application.git>
cd blog-application

# Run the automated setup script
npm run setup
```

The setup script will:

- Install dependencies for both frontend and backend
- Create environment files with secure defaults
- Set up the database with sample data

### Start the Application

```bash
# Run the following commands to start up the project

# Start the backend server
cd backend
npm run dev

# Start the frontend
cd frontend
npm run dev
```

Then open `http://localhost:3000` to view the website

### Logging in as Admin

To create, edit and delete blogs you will need to login as an admin
Visit `http://localhost:3000/login` and login using the default details below

- **Username**: `admin`
- **Password**: `admin123`

## API Endpoints

### Authentication

- `POST /api/auth/login` - User login

### Blog Posts (Public)

- `GET /api/blogs` - Get all blog posts
- `GET /api/blogs/:id` - Get blog post by ID
- `GET /api/blogs/slug/:slug` - Get blog post by slug

### Blog Posts (Admin Only)

- `POST /api/blogs` - Create new blog post
- `PATCH /api/blogs/:id` - Update blog post by ID
- `PATCH /api/blogs/slug/:slug` - Update blog post by slug
- `DELETE /api/blogs/:id` - Delete blog post

### Utility

- `GET /api/health` - Health check endpoint

## Usage

1. **Login** at `http://localhost:3000/login` with the default credentials
2. **Create Blog Posts** by clicking "New Post" or navigating to `/blog/new`
3. **Edit Blog Posts** by clicking the "Edit Post" button on any blog post
4. **View Blog Posts** at `/` to see all published posts

## License

This project is licensed under the MIT License.

---

**Happy blogging! 🚀**
