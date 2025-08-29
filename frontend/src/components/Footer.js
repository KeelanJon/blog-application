import React from "react"
import Image from "next/image"

export default function Footer() {
  return (
    <footer className="flex items-center justify-center py-12">
      <a
        className="flex items-center gap-2 hover:underline hover:underline-offset-4"
        href="https://keelanjon.com"
        target="_blank"
      >
        <Image
          aria-hidden
          src="/globe.svg"
          alt="Globe icon"
          width={16}
          height={16}
        />
        Built by KeelanJon
      </a>
    </footer>
  )
}
