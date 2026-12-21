
import Link from "next/link"
import { ArrowLeft, ShieldCheck } from "lucide-react"

export const metadata = {
  title: "Terms and Conditions | ODINI",
}

const EFFECTIVE_DATE = "15 December 2026"
const LAST_UPDATED = "15 December 2026"

const SUMMARY =
  "ODINI helps you find experiences and connects you with the business that offers them. ODINI does not take payments yet. When you book, we send your request to the host on WhatsApp, and you agree payment directly with them."

type Block = string | { steps: string[] }

const SECTIONS: { title: string; blocks: Block[] }[] = [
  {
    title: "Agreement and company information",
    blocks: [
      "These Terms apply to the ODINI website, apps and related services run by ODINI Technologies Limited (“ODINI”, “we”, “us”). By creating an account or using the platform, you agree to these Terms and our Privacy Policy.",
      "ODINI Technologies Limited is registered in Zambia under company number 120251038014, incorporated on 23 December 2025. Our address is Plot 2786, Off Airport Road, Meanwood Ndeke, Lusaka, Lusaka Province, Zambia.",
    ],
  },
  {
    title: "What ODINI provides",
    blocks: [
      "ODINI is a discovery platform for stays, events and activities in Zambia. The experiences are provided by independent accommodation providers, event organisers and activity operators (“Partners”), not by ODINI. ODINI does not provide transport.",
      "We are still adding features. Some parts of the platform may be in testing or temporarily unavailable.",
    ],
  },
  {
    title: "How bookings and payments work today",
    blocks: [
      "ODINI does not accept or process any payments. We do not take card, mobile money or any other payment through the platform, and we never hold your money.",
      "When you book a listing, this is what happens:",
      {
        steps: [
          "You choose a listing and send a booking request on ODINI.",
          "ODINI opens a WhatsApp chat between you and the Partner who owns the listing, with your request details.",
          "You and the Partner confirm availability, the final price and how you will pay, directly on WhatsApp.",
          "Your booking is confirmed only when the Partner confirms it to you.",
        ],
      },
      "Any payment you make goes straight to the Partner, using the method you agree with them. The agreement for the experience, including payment, is between you and the Partner. ODINI is not a party to that payment and cannot refund it.",
      "Before paying, check that you are talking to the business named on the listing. Never send money to a number or account you have not confirmed with the Partner. If something seems wrong, contact us before paying.",
      "If ODINI starts taking payments on the platform, we will update these Terms and show the payment terms at checkout before you pay.",
    ],
  },
  {
    title: "Eligibility and accounts",
    blocks: [
      "You must be at least 18 years old to create an account or make a booking request. A parent or guardian must make bookings for anyone under 18. Partners must list in their own name, or have authority to act for the business or group they list for.",
      "You must give accurate details, keep your login safe and tell us promptly if you think someone else has used your account. We may suspend an account for fraud, serious misuse, security risks or legal reasons. Where appropriate, we will tell you why and give you a chance to respond.",
    ],
  },
  {
    title: "Listings and Partner obligations",
    blocks: [
      "Partners are responsible for their listings and the services they provide. This covers descriptions, dates, prices, capacity, eligibility rules, venue details, licences and permits, safety arrangements, and replying to booking requests on WhatsApp.",
      "Partners must not post misleading, unlawful, discriminatory or unsafe offerings, fake tickets, or content that infringes anyone else's rights. ODINI may review listings, ask for evidence, and reject or remove listings.",
      "A verification badge, where shown, reflects only the checks we actually carried out. It is not a guarantee of safety or quality. ODINI does not currently check Partners' identity, licences or listings before they are published.",
    ],
  },
  {
    title: "Prices and fees",
    blocks: [
      "Prices on listings are set by Partners and shown in Zambian kwacha (ZMW) unless stated otherwise. A listed price is a guide. The final price is the one the Partner confirms to you on WhatsApp before you pay.",
      "ODINI does not charge you any fee for browsing or sending a booking request. Partners may pay ODINI under a separate Partner agreement. That does not add any charge to your booking.",
    ],
  },
  {
    title: "Cancellations and refunds",
    blocks: [
      "Each Partner sets its own cancellation and refund conditions. Partners should show these on the listing or tell you before you pay. Ask the Partner if they are not clear.",
      "Because payment goes directly to the Partner, any refund must come from the Partner. If a Partner cancels, changes or cannot deliver a confirmed booking, contact the Partner first. If you cannot resolve it, contact ODINI and we will follow up with the Partner and help where we can.",
      "Nothing in these Terms removes the rights you have under Zambian consumer protection law.",
    ],
  },
  {
    title: "Events and admission",
    blocks: [
      "Event organisers are responsible for event licences, lawful capacity, admission rules, venue safety, scheduling, communication with attendees, and checking tickets at the door. Age limits, accessibility information and important entry conditions must be shown on the event listing.",
      "Attendees must follow reasonable venue rules and the law.",
    ],
  },
  {
    title: "Stays and activities",
    blocks: [
      "Accommodation Partners must disclose check-in and check-out times, maximum guests, house rules, any extra charges, and cancellation terms. Activity Partners must describe requirements, accessibility, schedules, safety guidance and any important restrictions.",
      "Guests and participants must give accurate details and follow reasonable, lawful safety instructions.",
    ],
  },
  {
    title: "Content and acceptable use",
    blocks: [
      "You keep ownership of the content you upload, such as photos and descriptions. You give ODINI a limited, non-exclusive licence to host, display and process it to run and promote your listing and the platform, in line with privacy law.",
      "You must not upload unlawful, deceptive, infringing or harmful content, scrape the platform, interfere with its security, impersonate others, or manipulate bookings, reviews or referrals.",
    ],
  },
  {
    title: "Search results and recommendations",
    blocks: [
      "Search results and suggested listings may be ordered by relevance, availability, your preferences and similar factors. They are suggestions, not guarantees. Always check the listing details with the Partner before you pay.",
    ],
  },
  {
    title: "Communications and privacy",
    blocks: [
      "We may send you messages about your booking requests, account security and changes to the service. We send marketing messages only where the law allows, and you can opt out at any time.",
      "When you send a booking request, we share the details needed for the booking, such as your name, phone number and booking details, with the Partner through WhatsApp. WhatsApp's own terms and privacy policy apply to your chats there. Our Privacy Policy explains how we handle your personal information.",
    ],
  },
  {
    title: "Service availability and changes",
    blocks: [
      "We may maintain, update or temporarily pause the platform. We will take reasonable steps to fix errors and tell you about important changes. We cannot guarantee the platform will always be available.",
    ],
  },
  {
    title: "Responsibility and liability",
    blocks: [
      "Partners are responsible for the experiences they provide and for any payments they receive from you. ODINI is responsible for running the platform and for its own conduct under applicable law.",
      "Because ODINI does not receive or handle your payment, ODINI is not responsible for payments made to Partners or for refunding them. Nothing in these Terms excludes liability for fraud, wilful misconduct, or anything that cannot lawfully be excluded under Zambian law.",
    ],
  },
  {
    title: "Complaints and disputes",
    blocks: [
      "Email odinizambia@gmail.com with the listing name, the date of your request and details of the problem. We will acknowledge your complaint within 2 business days and work with the Partner to try to resolve it.",
      "These Terms are governed by the laws of Zambia. You may also seek remedies through the competent Zambian authorities and courts.",
    ],
  },
  {
    title: "Changes to these Terms and closing your account",
    blocks: [
      "We may update these Terms from time to time. Changes apply from the date they are posted and do not affect bookings already made. We will give notice of important changes.",
      "You can ask us to close your account at any time. We may keep some records where the law requires it.",
    ],
  },
  {
    title: "Contact us",
    blocks: [
      "ODINI Technologies Limited, Plot 2786, Off Airport Road, Meanwood Ndeke, Lusaka, Lusaka Province, Zambia.",
      "Email: odinizambia@gmail.com. Phone: +260 967 047 847 / +260 778 002 538.",
    ],
  },
]

function withPrivacyLink(text: string) {
  const parts = text.split("Privacy Policy")

  return parts.map((part, i) => (
    <span key={i}>
      {part}
      {i < parts.length - 1 && (
        <Link
          href="/privacy"
          className="font-semibold text-[#FF8CA5] underline-offset-4 hover:text-white hover:underline"
        >
          Privacy Policy
        </Link>
      )}
    </span>
  ))
}

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="relative overflow-hidden border-b border-white/10 bg-black">
        <div className="pointer-events-none absolute -right-24 -top-28 size-80 rounded-full bg-[#E8365D]/10 blur-3xl" />

        <div className="relative mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-white/60 transition hover:text-[#FF8CA5]"
          >
            <ArrowLeft size={16} />
            Back to home
          </Link>

          <div className="mt-10 flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl border border-[#E8365D]/25 bg-[#E8365D]/10">
              <ShieldCheck size={22} className="text-[#FF8CA5]" />
            </div>
            <p className="text-sm font-bold tracking-[0.2em] text-[#FF8CA5]">
              ODINI
            </p>
          </div>

          <h1 className="mt-5 text-3xl font-black tracking-tight sm:text-5xl">
            Terms and Conditions
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/60 sm:text-base">
            Rules for using the ODINI platform to find stays, events and activities in Zambia.
          </p>

          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs text-white/40">
            <span>Effective date: {EFFECTIVE_DATE}</span>
            <span>Last updated: {LAST_UPDATED}</span>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        {/* Summary */}
        <div className="rounded-2xl border border-[#E8365D]/20 bg-[#E8365D]/[0.07] p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 shrink-0 text-[#FF8CA5]" size={20} />
            <div>
              <h2 className="font-bold text-white">The essentials</h2>
              <p className="mt-2 text-sm leading-7 text-white/65">
                {SUMMARY}
              </p>
            </div>
          </div>
        </div>

        {/* Contents */}
        <nav
          aria-label="Contents"
          className="mt-8 rounded-2xl border border-white/10 bg-[#101010] p-5 sm:p-7"
        >
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FF8CA5]">
            On this page
          </p>

          <h2 className="mt-2 text-xl font-bold text-white">
            Table of contents
          </h2>

          <ol className="mt-5 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
            {SECTIONS.map((section, i) => (
              <li key={section.title}>
                <a
                  href={`#section-${i + 1}`}
                  className="group flex items-start gap-3 text-white/55 transition hover:text-white"
                >
                  <span className="font-semibold tabular-nums text-[#FF8CA5]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="group-hover:underline group-hover:decoration-[#E8365D] group-hover:underline-offset-4">
                    {section.title}
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {/* Terms sections */}
        <div className="mt-8 divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-[#101010] px-5 sm:px-8">
          {SECTIONS.map((section, i) => (
            <section
              key={section.title}
              id={`section-${i + 1}`}
              className="scroll-mt-24 py-7 sm:py-9"
            >
              <div className="flex items-start gap-4">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#E8365D]/10 text-sm font-bold text-[#FF8CA5]">
                  {i + 1}
                </span>

                <div className="min-w-0 flex-1">
                  <h2 className="text-lg font-bold tracking-tight text-white sm:text-xl">
                    {section.title}
                  </h2>

                  <div className="mt-4 space-y-4">
                    {section.blocks.map((block, j) =>
                      typeof block === "string" ? (
                        <p
                          key={j}
                          className="text-sm leading-8 text-white/60 sm:text-[15px]"
                        >
                          {withPrivacyLink(block)}
                        </p>
                      ) : (
                        <ol
                          key={j}
                          className="space-y-3 pl-5 text-sm leading-7 text-white/65 marker:font-semibold marker:text-[#FF8CA5] sm:text-[15px]"
                        >
                          {block.steps.map((step) => (
                            <li key={step} className="pl-2">
                              {step}
                            </li>
                          ))}
                        </ol>
                      )
                    )}
                  </div>
                </div>
              </div>
            </section>
          ))}
        </div>

        {/* Footer */}
        <footer className="mt-10 flex flex-col gap-4 border-t border-white/10 pt-7 text-sm sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/"
            className="font-bold tracking-wide text-white transition hover:text-[#FF8CA5]"
          >
            ODINI<span className="text-[#E8365D]">.</span>
          </Link>

          <div className="flex flex-wrap gap-5 text-white/45">
            <Link href="/privacy" className="transition hover:text-[#FF8CA5]">
              Privacy Policy
            </Link>
            <Link href="/explore" className="transition hover:text-[#FF8CA5]">
              Explore
            </Link>
            <Link href="/" className="transition hover:text-[#FF8CA5]">
              Home
            </Link>
          </div>
        </footer>
      </div>
    </main>
  )
}