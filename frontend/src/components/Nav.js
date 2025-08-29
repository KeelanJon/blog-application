import React from "react"
import ThemeToggle from "./ThemeToggle"
import ButtonPrimary from "./Buttons"
import Link from "next/link"

export default function Nav() {
  return (
    <header className="bg-background border-b border-foreground/20">
      <div className="max-w-6xl mx-auto px-4 py-4">
        <nav className="flex items-center justify-between px-4 py-4 mx-auto container">
          <h1 className="font-bold text-2xl">
            <Link href="/">Blog</Link>
          </h1>
          <div className="button-wrapper">
            <ThemeToggle />
            <Link href="/blog/new">
              <ButtonPrimary className="ml-2 text-sm">Add Post</ButtonPrimary>
            </Link>
            <Link href="/login">
              <ButtonPrimary className="ml-2 text-sm">Login</ButtonPrimary>
            </Link>
          </div>
        </nav>
      </div>
    </header>
  )
}
