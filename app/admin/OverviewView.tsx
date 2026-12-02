import type { AdminOverview } from "@/lib/admin"

// Displays the admin overview numbers. Fetching happens in page.tsx.

const LISTING_TYPES: { key: string; label: string }[] = [
  { key: "stay", label: "Stays" },
  { key: "event", label: "Events" },
  { key: "activity", label: "Activities" },
]

const number = new Intl.NumberFormat("en-US")

function label(text: string) {
  const words = text.replace(/_/g, " ")
  return words.charAt(0).toUpperCase() + words.slice(1)
}

function money(amount: number, currency: string) {
  return `${currency} ${number.format(amount)}`
}

// "+3 vs previous 7 days", coloured by direction
function Change({ now, before }: { now: number; before: number }) {
  const diff = now - before
  const tone =
    diff > 0 ? "text-emerald-700" : diff < 0 ? "text-red-600" : "text-gray-500"
  const text =
    diff === 0
      ? "Same as previous 7 days"
      : `${diff > 0 ? "+" : ""}${number.format(diff)} vs previous 7 days`
  return <p className={`mt-1 text-xs font-medium ${tone}`}>{text}</p>
}

function Stat({
  title,
  value,
  note,
  children,
}: {
  title: string
  value: number | string
  note?: string
  children?: React.ReactNode
}) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-[0_6px_24px_rgba(0,0,0,0.04)] sm:p-5">
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <p className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#3D0F15]">
        {typeof value === "number" ? number.format(value) : value}
      </p>
      {note && <p className="mt-1 text-xs text-gray-500">{note}</p>}
      {children}
    </div>
  )
}

// A small list of "name: count" rows, e.g. bookings by status
function Breakdown({ title, rows }: { title: string; rows: [string, number][] }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-[0_6px_24px_rgba(0,0,0,0.04)] sm:p-5">
      <p className="text-sm font-medium text-gray-500">{title}</p>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-gray-400">None yet</p>
      ) : (
        <dl className="mt-3 space-y-2">
          {rows.map(([name, count]) => (
            <div key={name} className="flex items-center justify-between text-sm">
              <dt className="text-gray-600">{label(name)}</dt>
              <dd className="font-semibold text-[#3D0F15]">{number.format(count)}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#7A1F2B]">{title}</h2>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">{children}</div>
    </section>
  )
}

export default function OverviewView({ o }: { o: AdminOverview }) {
  // Every listing type always shows, even at 0; unknown types are added after
  const typeRows = (counts: Record<string, number>): [string, number][] => {
    const known = LISTING_TYPES.map(({ key, label: name }): [string, number] => [name, counts[key] ?? 0])
    const extra = Object.entries(counts).filter(([key]) => !LISTING_TYPES.some((t) => t.key === key))
    return [...known, ...extra]
  }

  const statusRows = Object.entries(o.bookings.by_status).sort((a, b) => b[1] - a[1])

  const asOf = new Date(o.as_of).toLocaleString("en-GB", {
    timeZone: "Africa/Lusaka",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  })

  return (
    <main className="min-h-screen bg-[#F8F7F7]">
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold tracking-tight text-[#3D0F15] sm:text-3xl">
          How ODINI is doing
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Live numbers as of {asOf} (Zambia time). &ldquo;This week&rdquo; means the last 7 days.
        </p>

        <Section title="People">
          <Stat title="Total users" value={o.users.total}>
            <p className="mt-1 text-xs text-gray-500">
              {number.format(o.users.new_7d)} joined this week
            </p>
            <Change now={o.users.new_7d} before={o.users.new_prev_7d} />
          </Stat>
          <Stat title="Customers" value={o.users.customers} note="Everyone who isn't a host" />
          <Stat
            title="Hosts"
            value={o.users.hosts}
            note={`${number.format(o.hosts_with_active_listing)} with at least one live listing`}
          />
          <Stat
            title="New sign-ups today"
            value={o.users.new_today}
            note={`${number.format(o.users.new_30d)} in the last 30 days`}
          />
        </Section>

        <Section title="Listings">
          <Stat
            title="Live listings"
            value={o.listings.active}
            note={`of ${number.format(o.listings.total)} in total · ${number.format(o.listings.new_7d)} created this week`}
          />
          <Breakdown title="Live listings by type" rows={typeRows(o.listings.active_by_type)} />
        </Section>

        <Section title="Bookings">
          <Stat title="Bookings this week" value={o.bookings.new_7d}>
            <Change now={o.bookings.new_7d} before={o.bookings.new_prev_7d} />
          </Stat>
          <Stat
            title="Bookings today"
            value={o.bookings.new_today}
            note={`${number.format(o.bookings.total)} bookings ever`}
          />
          <Breakdown title="All bookings by status" rows={statusRows} />
          <Breakdown title="All bookings by type" rows={typeRows(o.bookings.by_type)} />
        </Section>

        <Section title="Event tickets">
          <Stat title="Tickets sold" value={o.tickets.confirmed} note="Confirmed, all time" />
          <Stat title="Sold this week" value={o.tickets.confirmed_7d}>
            <Change now={o.tickets.confirmed_7d} before={o.tickets.confirmed_prev_7d} />
          </Stat>
          <Stat title="Waiting for confirmation" value={o.tickets.pending} note="Tickets on pending bookings" />
        </Section>

        <section className="mt-10">
          <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#7A1F2B]">Payments</h2>
          <div className="mt-4 overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-[0_6px_24px_rgba(0,0,0,0.04)]">
            {o.payments.length === 0 ? (
              <p className="p-5 text-sm text-gray-400">No payments yet</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-left text-xs uppercase tracking-wider text-gray-500">
                    <th className="px-4 py-3 sm:px-5 font-semibold">Status</th>
                    <th className="px-4 py-3 sm:px-5 text-right font-semibold">Payments</th>
                    <th className="px-4 py-3 sm:px-5 text-right font-semibold">Amount</th>
                    <th className="hidden px-4 py-3 sm:px-5 text-right font-semibold sm:table-cell">This week</th>
                  </tr>
                </thead>
                <tbody>
                  {o.payments.map((p) => (
                    <tr key={`${p.status}-${p.currency}`} className="border-b border-gray-50 last:border-0">
                      <td className="px-4 py-3 sm:px-5 font-medium text-gray-700">{label(p.status)}</td>
                      <td className="px-4 py-3 sm:px-5 text-right text-gray-700">{number.format(p.count)}</td>
                      <td className="px-4 py-3 sm:px-5 text-right font-semibold text-[#3D0F15]">{money(p.amount, p.currency)}</td>
                      <td className="hidden px-4 py-3 sm:px-5 text-right text-gray-500 sm:table-cell">
                        {number.format(p.count_7d)} · {money(p.amount_7d, p.currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>
    </main>
  )
}
