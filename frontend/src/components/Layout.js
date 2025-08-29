import React from "react"
import Nav from "./Nav"
import { Geist, Geist_Mono } from "next/font/google"
import Footer from "./Footer"

// Handle font customisation globally within Layout

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  weight: "variable",
})

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  weight: "variable",
})

export default function Layout(props) {
  return (
    <div className={`${geistMono.variable} ${geistSans.variable} font-sans`}>
      <Nav /> {props.children} <Footer />
    </div>
  )
}
