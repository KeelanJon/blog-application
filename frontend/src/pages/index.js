import Image from "next/image"
import BlogGrid from "@/components/BlogGrid"

export default function Home() {
  return (
    <div className="pb-20 sm:p-20">
      <main>
        <BlogGrid />
      </main>
    </div>
  )
}
