"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowUpRight, LayoutDashboard, ShieldCheck, Store } from "lucide-react"

// More pages (Customers, Bookings) get added here as they're built
const LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/hosts", label: "Hosts", icon: Store },
]

function isActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin"
  return pathname === href || pathname.startsWith(`${href}/`)
}

export default function AdminNavbar() {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#3D0F15]">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3 sm:gap-6">
          <Link href="/admin" className="flex shrink-0 items-center gap-2 whitespace-nowrap text-white">
            <ShieldCheck size={18} className="text-[#D4A64A]" />
            <span className="text-sm font-bold tracking-wide">
              ODINI <span className="text-[#EBC778]">Admin</span>
            </span>
          </Link>

          <nav aria-label="Admin" className="flex items-center gap-0.5 sm:gap-1">
            {LINKS.map(({ href, label, icon: Icon }) => {
              const active = isActive(pathname, href)
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-1.5 text-sm font-medium transition sm:gap-2 sm:px-3 ${
                    active
                      ? "bg-white/10 text-white"
                      : "text-white/65 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon size={15} />
                  {label}
                </Link>
              )
            })}
          </nav>
        </div>

        <Link
          href="/user"
          aria-label="Back to ODINI"
          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-medium text-white/60 transition hover:text-white"
        >
          <span className="hidden sm:inline">Back to ODINI</span>
          <ArrowUpRight size={14} />
        </Link>
      </div>
    </header>
  )
}
