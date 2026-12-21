
import Link from "next/link"
import { ArrowLeft, ShieldCheck } from "lucide-react"

export const metadata = {
  title: "Privacy Policy | ODINI",
}

const EFFECTIVE_DATE = "13 December 2026"
const LAST_UPDATED = "13 December 2026"

// Plain-language policy based on what ODINI actually collects and does today.
// Update it whenever ODINI starts collecting something new (for example
// analytics) or uses a new service provider.
const SECTIONS: { title: string; paragraphs: string[] }[] = [
  {
    title: "Who we are",
    paragraphs: [
      "ODINI is run by ODINI Technologies Limited, Plot 2786, Off Airport Road, Meanwood Ndeke, Lusaka, Zambia. This policy explains what personal information we collect when you use the ODINI website and apps, why we collect it, who we share it with, and the choices you have.",
      "We only collect what we need to run ODINI, and we do not sell your personal information.",
    ],
  },
  {
    title: "What we collect",
    paragraphs: [
      "Your account: your name, email address and WhatsApp number. Your password is stored securely by our login provider, and we never see it. You can also choose to add your location, date of birth, gender and a profile photo.",
      "Signing in with Google or Facebook: if you choose this, we receive the name and email address on that account. We do not receive your Google or Facebook password, and we never post anything on your behalf.",
      "Bookings: what you book, the dates, the number of guests or tickets, and the name, phone number and email address you give for the booking.",
      "Payments: the phone number used to pay, the amount, the payment status and a reference number. We do not receive or store your mobile money PIN or card details.",
      "Hosts: your business name, contact number, and the listings and photos you publish.",
      "Your activity on ODINI: listings you save, your booking history and your notifications. We use these to run your account and to suggest experiences you may like.",
      "Technical information: small files called cookies that keep you logged in, and standard records kept by our hosting providers for security, such as your IP address and the type of device and browser you use.",
    ],
  },
  {
    title: "How we use it",
    paragraphs: [
      "To create and manage your account; to process your bookings and payments; to let you and the host contact each other about a booking; to send you messages about your bookings and account; to suggest stays, events and activities in your \"For You\" feed; to keep ODINI safe and prevent fraud; and to meet our legal obligations.",
      "We look at overall numbers, such as how many people signed up or booked this week, to understand how ODINI is doing. These are counts, not information about individual people.",
      "We will only send you promotional messages if you have agreed to receive them, and you can stop them at any time.",
    ],
  },
  {
    title: "Who we share it with",
    paragraphs: [
      "Hosts: when you book, the host receives your name, contact details and the booking details so they can provide the service. When you contact a host, you see their business name and WhatsApp number.",
      "Service providers who run parts of ODINI for us: Supabase (our database and login system), Vercel (our website hosting) and onTech (mobile money payments). If you sign in with Google or Facebook, that company is involved in signing you in. These providers may only use your information to provide their service to ODINI.",
      "The authorities, where the law requires it, or where it is needed to protect people's safety or prevent fraud.",
      "We do not sell your personal information or share it with advertisers.",
    ],
  },
  {
    title: "Where it is stored",
    paragraphs: [
      "Your information is stored on servers run by our service providers, which may be located outside Zambia. We use established providers and limit access to the people who need it to run ODINI.",
    ],
  },
  {
    title: "How long we keep it",
    paragraphs: [
      "We keep your information while your account is open. If you ask us to delete your account, we delete or anonymise your personal information within a reasonable time, except booking and payment records we need to keep for accounting, to resolve disputes, or because the law requires it.",
    ],
  },
  {
    title: "How we keep it safe",
    paragraphs: [
      "Information sent between your device and ODINI is encrypted. Passwords are never stored in readable form. Our database rules mean each user can only see their own account and bookings, and only a small number of named ODINI team members can see overall figures.",
      "No system is perfectly secure. If a security problem affects your information, we will tell you and the relevant authority as the law requires.",
    ],
  },
  {
    title: "Your choices and rights",
    paragraphs: [
      "You can see and update most of your details in your ODINI profile at any time.",
      "You can also ask us for a copy of your personal information, ask us to correct or delete it, or tell us to stop using it for a particular purpose. Email odinizambia@gmail.com from the email address on your account, and we will reply as soon as we can and within the time the law requires.",
      "If you are not happy with how we handle your information, please contact us first. You can also complain to Zambia's Office of the Data Protection Commissioner.",
    ],
  },
  {
    title: "Children",
    paragraphs: [
      "ODINI is meant for adults. People under 18 should only use ODINI with permission from a parent or guardian. If you believe a child has given us personal information without permission, contact us and we will remove it.",
    ],
  },
  {
    title: "Cookies",
    paragraphs: [
      "We only use cookies that ODINI needs to work, such as keeping you logged in and keeping your account secure. We do not use advertising cookies. If we start using other cookies, for example to count page visits, we will update this policy first.",
    ],
  },
  {
    title: "Changes to this policy",
    paragraphs: [
      "We may update this policy as ODINI grows. The date at the top shows when it last changed, and we will let you know about important changes through ODINI or by email.",
    ],
  },
  {
    title: "Contact us",
    paragraphs: [
      "ODINI Technologies Limited — Plot 2786, Off Airport Road, Meanwood Ndeke, Lusaka, Lusaka Province, Zambia, odinizambia@gmail.com, +260 967 047 847 / +260 778 002 538.",
    ],
  },
]

// Public page (outside /user) so people can read it before they sign up.
// Same layout as the Terms page.
export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header band */}
      <section className="bg-[#7A1F2B]">
        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#F7EDEF]/80 hover:text-white"
          >
            <ArrowLeft size={16} />
            Back
          </Link>

          <p className="mt-6 text-sm font-semibold uppercase tracking-wider text-[#F7EDEF]/80">
            ODINI
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-3 text-[#F7EDEF]/90">
            What personal information ODINI collects, why, and the choices you have
          </p>
          <p className="mt-4 text-sm text-[#F7EDEF]/70">
            Effective date: {EFFECTIVE_DATE} &nbsp;|&nbsp; Last updated: {LAST_UPDATED}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        {/* Draft notice */}
        <div className="rounded-xl border border-[#D4A64A]/40 bg-[#D4A64A]/10 px-4 py-3 text-sm text-gray-700">
          <strong className="font-semibold text-gray-900">Draft:</strong> this policy will be reviewed
          by our lawyers and may be updated. We will always show the latest version here.
        </div>

        {/* Contents */}
        <nav
          aria-label="Contents"
          className="mt-8 rounded-2xl border border-[#7A1F2B]/15 bg-white p-6 shadow-sm"
        >
          <h2 className="text-sm font-semibold uppercase tracking-wide text-[#7A1F2B]">
            Contents
          </h2>
          <ol className="mt-3 grid gap-1.5 text-sm sm:grid-cols-2">
            {SECTIONS.map((section, i) => (
              <li key={section.title}>
                <a href={`#section-${i + 1}`} className="text-gray-600 hover:text-[#7A1F2B]">
                  {i + 1}. {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {/* Sections */}
        <div className="mt-8 space-y-8 rounded-2xl bg-white p-6 shadow-sm sm:p-10">
          {SECTIONS.map((section, i) => (
            <section key={section.title} id={`section-${i + 1}`} className="scroll-mt-24">
              <h2 className="text-lg font-semibold text-gray-900">
                <span className="text-[#7A1F2B]">{i + 1}.</span> {section.title}
              </h2>
              <div className="mt-3 space-y-3">
                {section.paragraphs.map((p, j) => (
                  <p key={j} className="leading-7 text-gray-600">
                    {p}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  )
}
