import { Mail, MessageCircle, Phone } from "lucide-react"
import type { AdminHost } from "@/lib/admin"
import { toWhatsAppNumber } from "@/app/user/listings/[id]/book/whatsapp"

// Displays the Hosts list. Fetching happens in page.tsx.

const number = new Intl.NumberFormat("en-US")

function hostTitle(h: AdminHost) {
  return h.business_name || h.host_name || h.email || "Unnamed host"
}

function date(value: string | null) {
  if (!value) return "—"
  return new Date(value).toLocaleDateString("en-GB", {
    timeZone: "Africa/Lusaka",
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

// "3 days" / "5 hours"
function waitingFor(since: string | null) {
  if (!since) return ""
  const hours = Math.floor((Date.now() - new Date(since).getTime()) / 3_600_000)
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"}`
  const days = Math.floor(hours / 24)
  return `${days} day${days === 1 ? "" : "s"}`
}

function ContactLinks({ h }: { h: AdminHost }) {
  const wa = toWhatsAppNumber(h.phone)
  const greeting = encodeURIComponent(
    `Hi ${h.host_name || hostTitle(h)}, this is the ODINI team. You have bookings waiting for your confirmation on ODINI.`
  )
  const link =
    "inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 transition hover:border-[#7A1F2B]/30 hover:text-[#7A1F2B]"

  return (
    <div className="flex flex-wrap gap-2">
      {wa && (
        <a href={`https://wa.me/${wa}?text=${greeting}`} target="_blank" rel="noopener noreferrer" className={link}>
          <MessageCircle size={14} /> WhatsApp
        </a>
      )}
      {h.phone && (
        <a href={`tel:${h.phone.replace(/\s/g, "")}`} className={link}>
          <Phone size={14} /> Call
        </a>
      )}
      {h.email && (
        <a href={`mailto:${h.email}`} className={link}>
          <Mail size={14} /> Email
        </a>
      )}
    </div>
  )
}

export default function HostsView({ hosts }: { hosts: AdminHost[] }) {
  const needAttention = hosts.filter((h) => h.waiting_over_24h > 0)
  const withLiveListing = hosts.filter((h) => h.live_listings > 0).length

  return (
    <main className="min-h-screen bg-[#F8F7F7]">
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold tracking-tight text-[#3D0F15] sm:text-3xl">Hosts</h1>
        <p className="mt-1 text-sm text-gray-500">
          {number.format(hosts.length)} hosts · {number.format(withLiveListing)} with at least one live listing
        </p>

        {/* NEEDS ATTENTION */}
        <section className="mt-8">
          <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#7A1F2B]">
            Not responding: bookings waiting over 24 hours
          </h2>

          {needAttention.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50 p-5 text-sm font-medium text-emerald-800">
              All hosts are on top of their bookings. Nothing has been waiting more than 24 hours.
            </p>
          ) : (
            <ul className="mt-4 grid gap-3 md:grid-cols-2">
              {needAttention.map((h) => (
                <li
                  key={h.host_id}
                  className="rounded-2xl border border-amber-200 bg-white p-5 shadow-[0_6px_24px_rgba(0,0,0,0.04)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#3D0F15]">{hostTitle(h)}</p>
                      {h.business_name && h.host_name && (
                        <p className="truncate text-sm text-gray-500">{h.host_name}</p>
                      )}
                    </div>
                    <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">
                      {number.format(h.waiting_over_24h)} overdue
                    </span>
                  </div>
                  <p className="mt-3 text-sm text-gray-700">
                    Oldest booking waiting <strong>{waitingFor(h.oldest_waiting_since)}</strong>
                    {h.waiting_on_host > h.waiting_over_24h &&
                      ` · ${number.format(h.waiting_on_host)} waiting in total`}
                  </p>
                  <div className="mt-4">
                    <ContactLinks h={h} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* ALL HOSTS */}
        <section className="mt-10">
          <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#7A1F2B]">All hosts</h2>

          {hosts.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-gray-100 bg-white p-5 text-sm text-gray-400">No hosts yet</p>
          ) : (
            <>
            {/* Phones: one card per host */}
            <ul className="mt-4 space-y-3 md:hidden">
              {hosts.map((h) => (
                <li key={h.host_id} className="rounded-2xl border border-gray-100 bg-white p-4 shadow-[0_6px_24px_rgba(0,0,0,0.04)]">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-gray-800">{hostTitle(h)}</p>
                      {h.business_name && h.host_name && (
                        <p className="truncate text-xs text-gray-500">{h.host_name}</p>
                      )}
                    </div>
                    {h.waiting_on_host > 0 && (
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                          h.waiting_over_24h > 0 ? "bg-amber-100 text-amber-800" : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {number.format(h.waiting_on_host)} waiting
                      </span>
                    )}
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                    <div>
                      <dt className="text-xs text-gray-500">Live listings</dt>
                      <dd className="text-gray-800">
                        {number.format(h.live_listings)} <span className="text-gray-400">/ {number.format(h.total_listings)}</span>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-gray-500">Bookings (30 days)</dt>
                      <dd className="text-gray-800">
                        {number.format(h.bookings_30d)} <span className="text-gray-400">· {number.format(h.bookings_total)} ever</span>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-gray-500">Joined</dt>
                      <dd className="text-gray-800">{date(h.host_since)}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-gray-500">Last booking</dt>
                      <dd className="text-gray-800">{date(h.last_booking_at)}</dd>
                    </div>
                  </dl>
                  <div className="mt-4">
                    <ContactLinks h={h} />
                  </div>
                </li>
              ))}
            </ul>

            {/* Computers: the full table */}
            <div className="mt-4 hidden overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-[0_6px_24px_rgba(0,0,0,0.04)] md:block">
              <table className="w-full min-w-[760px] text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-left text-xs uppercase tracking-wider text-gray-500">
                    <th className="px-4 py-3 font-semibold sm:px-5">Host</th>
                    <th className="px-4 py-3 font-semibold sm:px-5">Joined</th>
                    <th className="px-4 py-3 text-right font-semibold sm:px-5">Live listings</th>
                    <th className="px-4 py-3 text-right font-semibold sm:px-5">Bookings (30 days)</th>
                    <th className="px-4 py-3 text-right font-semibold sm:px-5">Waiting on host</th>
                    <th className="px-4 py-3 font-semibold sm:px-5">Last booking</th>
                    <th className="px-4 py-3 font-semibold sm:px-5">Contact</th>
                  </tr>
                </thead>
                <tbody>
                  {hosts.map((h) => (
                    <tr key={h.host_id} className="border-b border-gray-50 align-top last:border-0">
                      <td className="px-4 py-3 sm:px-5">
                        <p className="font-medium text-gray-800">{hostTitle(h)}</p>
                        {h.business_name && h.host_name && (
                          <p className="text-xs text-gray-500">{h.host_name}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-gray-600 sm:px-5">{date(h.host_since)}</td>
                      <td className="px-4 py-3 text-right text-gray-700 sm:px-5">
                        {number.format(h.live_listings)}
                        <span className="text-gray-400"> / {number.format(h.total_listings)}</span>
                      </td>
                      <td className="px-4 py-3 text-right text-gray-700 sm:px-5">
                        {number.format(h.bookings_30d)}
                        <span className="text-gray-400"> · {number.format(h.bookings_total)} ever</span>
                      </td>
                      <td className="px-4 py-3 text-right sm:px-5">
                        {h.waiting_on_host === 0 ? (
                          <span className="text-gray-400">0</span>
                        ) : (
                          <span
                            className={`font-semibold ${h.waiting_over_24h > 0 ? "text-amber-700" : "text-gray-800"}`}
                          >
                            {number.format(h.waiting_on_host)}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-gray-600 sm:px-5">{date(h.last_booking_at)}</td>
                      <td className="px-4 py-3 sm:px-5">
                        <ContactLinks h={h} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            </>
          )}
          <p className="mt-3 text-xs text-gray-500">
            &ldquo;Waiting on host&rdquo; counts pending stay and activity bookings, and event bookings that are paid but not yet confirmed.
          </p>
        </section>
      </div>
    </main>
  )
}
