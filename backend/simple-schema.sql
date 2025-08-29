-- simple-schema.sql
-- Minimal PostgreSQL Database Schema for Blog Application

-- Create database (run this separately as superuser)
-- CREATE DATABASE blog_db;

-- Users table (basic essentials only)
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  is_admin BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Blog posts table (just the essentials)
CREATE TABLE blog_posts (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  excerpt TEXT NOT NULL,
  content TEXT NOT NULL,
  category VARCHAR(50) NOT NULL,
  read_time VARCHAR(20),
  published BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Basic indexes for performance
CREATE INDEX idx_blog_posts_published ON blog_posts(published);
CREATE INDEX idx_blog_posts_slug ON blog_posts(slug);
CREATE INDEX idx_users_email ON users(email);

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at
CREATE TRIGGER update_blog_posts_updated_at
  BEFORE UPDATE ON blog_posts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Insert some basic sample data
INSERT INTO blog_posts (title, slug, excerpt, content, category, read_time, published) VALUES
(
  'Getting Started with Next.js',
  'getting-started-with-nextjs',
  'A beginner-friendly guide to building your first Next.js application.',
  'Next.js is a powerful React framework that makes building web applications easier. In this post, we''ll cover the basics of getting started with Next.js and building your first application.',
  'Tutorial',
  '5 min read',
  true
),
(
  'CSS Grid vs Flexbox',
  'css-grid-vs-flexbox',
  'Understanding when to use CSS Grid and when to use Flexbox in your layouts.',
  'Both CSS Grid and Flexbox are powerful layout tools, but they serve different purposes. CSS Grid is best for two-dimensional layouts, while Flexbox excels at one-dimensional layouts.',
  'CSS',
  '8 min read',
  true
),
(
  'React Hooks Explained',
  'react-hooks-explained',
  'Learn the most commonly used React Hooks and how they can improve your code.',
  'React Hooks have revolutionized how we write React components. This post covers useState, useEffect, and other essential hooks with practical examples.',
  'React',
  '12 min read',
  false
);

-- Insert a default admin user
-- Password is 'admin123' - you should change this!
INSERT INTO users (username, email, password_hash, is_admin) VALUES
('admin', 'admin@example.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewvGBsKP.LmhQjYK', true);