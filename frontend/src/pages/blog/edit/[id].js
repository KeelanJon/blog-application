import React, { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/router"
import EditBlogForm from "@/components/EditBlogForm"

export default function BlogFormPage() {
  return (
    <div>
      <EditBlogForm />
    </div>
  )
}
