import React from "react"

export function ButtonPrimary({ className = "", children, ...props }) {
  return (
    <button
      className={`cursor-pointer inline-flex items-center justify-center rounded-md text-md font-medium px-4 py-2 transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-background bg-foreground text-background hover:bg-foreground/90 ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export function ButtonSecondary({ className = "", children, ...props }) {
  return (
    <button
      className={`inline-flex items-center justify-center rounded-md border border-foreground/20 bg-background text-foreground shadow-sm transition-colors hover:bg-foreground/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 ring-offset-background ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export default ButtonPrimary
