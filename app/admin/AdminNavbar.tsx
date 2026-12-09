"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowUpRight, LayoutDashboard, ShieldCheck } from "lucide-react"

// More pages (Customers, Hosts, Bookings) get added here as they're built
const LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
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
        <div className="flex items-center gap-6">
          <Link href="/admin" className="flex items-center gap-2 text-white">
            <ShieldCheck size={18} className="text-[#D4A64A]" />
            <span className="text-sm font-bold tracking-wide">
              ODINI <span className="text-[#EBC778]">Admin</span>
            </span>
          </Link>

          <nav aria-label="Admin" className="flex items-center gap-1">
            {LINKS.map(({ href, label, icon: Icon }) => {
              const active = isActive(pathname, href)
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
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
          className="inline-flex items-center gap-1 text-xs font-medium text-white/60 transition hover:text-white"
        >
          Back to ODINI
          <ArrowUpRight size={14} />
        </Link>
      </div>
    </header>
  )
}
