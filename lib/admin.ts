import { cache } from "react"
import { createClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/supabase/auth"

// Is the logged-in user an admin?
// Admins are added only from the Supabase SQL Editor (supabase/sql/). The
// database rule on `admins` lets each user see only their own row, so this
// returns true only for admins. The admin numbers themselves are also checked
// again inside the database, so this is not the only lock.
export const isCurrentUserAdmin = cache(async (): Promise<boolean> => {
  const user = await getCurrentUser()
  if (!user) return false

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle()

  if (error) {
    console.error("Admin check failed:", error.message)
    return false
  }

  return Boolean(data)
})

// Shape of public.admin_overview() (supabase/sql/odini-admin-1-setup.sql)
export type AdminOverview = {
  as_of: string
  users: {
    total: number
    hosts: number
    customers: number
    new_today: number
    new_7d: number
    new_prev_7d: number
    new_30d: number
  }
  hosts_with_active_listing: number
  listings: {
    total: number
    active: number
    new_7d: number
    active_by_type: Record<string, number>
  }
  bookings: {
    total: number
    new_today: number
    new_7d: number
    new_prev_7d: number
    by_status: Record<string, number>
    by_type: Record<string, number>
  }
  tickets: {
    confirmed: number
    pending: number
    confirmed_7d: number
    confirmed_prev_7d: number
  }
  payments: {
    status: string
    currency: string
    count: number
    amount: number
    count_7d: number
    amount_7d: number
  }[]
}
