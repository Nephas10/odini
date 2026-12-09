import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/supabase/auth"
import { isCurrentUserAdmin } from "@/lib/admin"
import AdminNavbar from "./AdminNavbar"

export const metadata: Metadata = {
  title: "ODINI Admin",
  robots: { index: false, follow: false },
}

// Wraps every admin page: only admins get through.
// Everyone else sees "page not found", so the admin area isn't advertised.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser()
  if (!user) redirect("/auth/login?next=/admin")

  if (!(await isCurrentUserAdmin())) notFound()

  return (
    <>
      <AdminNavbar />
      {children}
    </>
  )
}
