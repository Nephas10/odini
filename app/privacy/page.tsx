
import Link from "next/link"
import { ArrowLeft, ShieldCheck } from "lucide-react"

export const metadata = {
  title: "Privacy Policy | ODINI",
}

const EFFECTIVE_DATE = "15 December 2026"
const LAST_UPDATED = "15 December 2026"

type Block =
  | string
  | { label: string; text: string }
  | { bullets: string[] }

const SECTIONS: { title: string; blocks: Block[] }[] = [
  {
    title: "Who we are",
    blocks: [
      "ODINI is run by ODINI Technologies Limited, Plot 2786, Off Airport Road, Meanwood Ndeke, Lusaka, Zambia. This policy explains what personal information we collect when you use the ODINI website and apps, why we collect it, who we share it with, and the choices you have.",
      "We only collect what we need to run ODINI, and we do not sell your personal information.",
    ],
  },
  {
    title: "What we collect",
    blocks: [
      {
        label: "Your account",
        text: "Your name, email address and WhatsApp number. Your password is stored securely by our login provider, and we never see it. You can also choose to add your location, date of birth, gender and a profile photo.",
      },
      {
        label: "Signing in with Google",
        text: "If you choose this, we receive the name and email address on your Google account. We do not receive your Google password, and we never post anything on your behalf.",
      },
      {
        label: "Booking requests",
        text: "The listing you ask about, the dates, the number of guests or tickets, and the name, phone number and email address you give for the request.",
      },
      {
        label: "Payments",
        text: "ODINI does not take payments, so we do not collect or store any payment details. You agree payment directly with the host.",
      },
      {
        label: "Hosts",
        text: "Your business name, contact number, and the listings and photos you publish.",
      },
      {
        label: "Your activity on ODINI",
        text: "Listings you save, your booking requests and your notifications. We use these to run your account and to suggest experiences you may like.",
      },
      {
        label: "Technical information",
        text: "Small files called cookies that keep you logged in, and standard records kept by our hosting providers for security, such as your IP address and the type of device and browser you use.",
      },
    ],
  },
  {
    title: "How we use it",
    blocks: [
      "We use your information to:",
      {
        bullets: [
          "create and manage your account",
          "send your booking requests to hosts",
          "let you and the host contact each other on WhatsApp",
          "send you messages about your requests and account",
          "suggest stays, events and activities in your “For You” feed",
          "keep ODINI safe and prevent fraud",
          "meet our legal obligations",
        ],
      },
      "We look at overall numbers, such as how many people signed up or sent booking requests this week, to understand how ODINI is doing. These are counts, not information about individual people.",
      "We will only send you promotional messages if you have agreed to receive them, and you can stop them at any time.",
    ],
  },
  {
    title: "Who we share it with",
    blocks: [
      {
        label: "Hosts",
        text: "When you send a booking request, the host receives your name, contact details and the request details so they can reply and provide the service. You see the host's business name and WhatsApp number.",
      },
      {
        label: "WhatsApp",
        text: "Booking requests are sent through WhatsApp, which is run by Meta. Once you are chatting with a host on WhatsApp, WhatsApp's own terms and privacy policy apply to that chat. ODINI cannot see or control your WhatsApp messages.",
      },
      {
        label: "Service providers who run parts of ODINI for us",
        text: "Supabase (our database and login system) and Vercel (our website hosting). If you sign in with Google, Google is involved in signing you in. These providers may only use your information to provide their service to ODINI.",
      },
      {
        label: "The authorities",
        text: "Where the law requires it, or where it is needed to protect people's safety or prevent fraud.",
      },
      "We do not sell your personal information or share it with advertisers.",
    ],
  },
  {
    title: "Where it is stored",
    blocks: [
      "Your information is stored on servers run by our service providers, which may be located outside Zambia. We use established providers and limit access to the people who need it to run ODINI.",
    ],
  },
  {
    title: "How long we keep it",
    blocks: [
      "We keep your information while your account is open. If you ask us to delete your account, we will delete or anonymise your personal information within 30 days. We may keep records of booking requests for longer where we need them to resolve a dispute or the law requires it.",
    ],
  },
  {
    title: "How we keep it safe",
    blocks: [
      "Information sent between your device and ODINI is encrypted. Passwords are never stored in readable form. Our database rules mean each user can only see their own account and booking requests, and hosts can only see requests sent to their own listings. Only a small number of named ODINI team members can see overall figures.",
      "No system is perfectly secure. If a security problem affects your information, we will tell you and the relevant authority as the law requires.",
    ],
  },
  {
    title: "Your choices and rights",
    blocks: [
      "You can see and update most of your details in your ODINI profile at any time.",
      "You can also ask us for a copy of your personal information, ask us to correct or delete it, or tell us to stop using it for a particular purpose. Email odinizambia@gmail.com from the email address on your account, and we will reply as soon as we can and within the time the law requires.",
      "If you are not happy with how we handle your information, please contact us first. You can also complain to Zambia's Office of the Data Protection Commissioner.",
    ],
  },
  {
    title: "Children",
    blocks: [
      "You must be at least 18 to create an ODINI account. Anyone under 18 can browse listings without an account, and a parent or guardian must send any booking request for them.",
      "We do not knowingly collect personal information from anyone under 18. If you believe a child has given us personal information, contact us and we will delete it.",
    ],
  },
  {
    title: "Cookies",
    blocks: [
      "We only use cookies that ODINI needs to work, such as keeping you logged in and keeping your account secure. We do not use advertising cookies. If we start using other cookies, for example to count page visits, we will update this policy first.",
    ],
  },
  {
    title: "Changes to this policy",
    blocks: [
      "We may update this policy as ODINI grows, for example when we start taking payments on the platform. The date at the top shows when it last changed. We will tell you about important changes through ODINI or by email before they take effect.",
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

function renderBlock(block: Block, key: number) {
  if (typeof block === "string") {
    return (
      <p
        key={key}
        className="text-sm leading-8 text-white/60 sm:text-[15px]"
      >
        {block}
      </p>
    )
  }

  if ("bullets" in block) {
    return (
      <ul
        key={key}
        className="list-disc space-y-2 pl-6 text-sm leading-7 text-white/65 marker:text-[#FF8CA5] sm:text-[15px]"
      >
        {block.bullets.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    )
  }

  return (
    <p
      key={key}
      className="text-sm leading-8 text-white/60 sm:text-[15px]"
    >
      <strong className="font-semibold text-white">
        {block.label}:
      </strong>{" "}
      {block.text}
    </p>
  )
}

export default function PrivacyPage() {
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
            Privacy Policy
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/60 sm:text-base">
            What personal information ODINI collects, why, and the choices you have.
          </p>

          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs text-white/40">
            <span>Effective date: {EFFECTIVE_DATE}</span>
            <span>Last updated: {LAST_UPDATED}</span>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        {/* Contents */}
        <nav
          aria-label="Contents"
          className="rounded-2xl border border-white/10 bg-[#101010] p-5 sm:p-7"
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

        {/* Policy sections */}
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
                      renderBlock(block, j)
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
            <Link
              href="/terms"
              className="transition hover:text-[#FF8CA5]"
            >
              Terms and Conditions
            </Link>

            <Link
              href="/explore"
              className="transition hover:text-[#FF8CA5]"
            >
              Explore
            </Link>

            <Link
              href="/"
              className="transition hover:text-[#FF8CA5]"
            >
              Home
            </Link>
          </div>
        </footer>
      </div>
    </main>
  )
}
