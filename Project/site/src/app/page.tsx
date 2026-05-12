import Link from 'next/link'

const features = [
  {
    icon: '🃏',
    title: 'Play Real Hands',
    body: 'Full Texas Hold\'em against an AI opponent. Every bet, raise, and fold matters.',
  },
  {
    icon: '🎓',
    title: 'Get Coached',
    body: 'After every decision, your coach explains whether it was right — and shows the math.',
  },
  {
    icon: '📊',
    title: 'See the Numbers',
    body: 'Live pot odds and equity % while you play, so the math becomes intuition.',
  },
]

const steps = [
  { n: '01', text: 'Open the table — your hand is dealt instantly.' },
  { n: '02', text: 'See your equity and pot odds before you act.' },
  { n: '03', text: 'Make your move, get instant coaching on why it was right or wrong.' },
]

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0a1a0f] text-white">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5 border-b border-white/10">
        <span className="font-black text-2xl tracking-widest text-green-400">FELT</span>
        <Link
          href="/game"
          className="px-5 py-2 rounded-full bg-green-700 hover:bg-green-600 text-sm font-bold tracking-wide transition-colors"
        >
          Play Now
        </Link>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-8 pt-20 pb-16 text-center">
        <p className="text-green-500 text-xs font-bold uppercase tracking-[0.3em] mb-4">Texas Hold'em · AI Coach · Free to Play</p>
        <h1 className="text-6xl sm:text-7xl font-black leading-none tracking-tight mb-6">
          Learn poker<br />
          <span className="text-green-400">by playing,</span><br />
          not watching.
        </h1>
        <p className="text-white/60 text-lg max-w-xl mx-auto leading-relaxed mb-10">
          Stop watching tutorials you forget in an hour. Felt puts you at the table, shows you the math, and coaches you through every decision in plain language.
        </p>
        <Link
          href="/game"
          className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-green-600 hover:bg-green-500 font-bold text-lg tracking-wide transition-colors shadow-[0_0_40px_rgba(34,197,94,0.25)]"
        >
          Deal Me In →
        </Link>
      </section>

      {/* Features */}
      <section className="max-w-4xl mx-auto px-8 pb-16 grid sm:grid-cols-3 gap-4">
        {features.map((f) => (
          <div key={f.title} className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="text-3xl mb-3">{f.icon}</div>
            <h3 className="font-bold text-lg mb-2">{f.title}</h3>
            <p className="text-white/60 text-sm leading-relaxed">{f.body}</p>
          </div>
        ))}
      </section>

      {/* How it works */}
      <section className="max-w-4xl mx-auto px-8 pb-20">
        <h2 className="text-3xl font-black mb-8 text-center">How it works</h2>
        <div className="flex flex-col gap-4">
          {steps.map((s) => (
            <div key={s.n} className="flex items-start gap-5 bg-white/5 border border-white/10 rounded-2xl p-5">
              <span className="font-black text-3xl text-green-400/50 leading-none">{s.n}</span>
              <p className="text-white/80 text-base leading-relaxed pt-1">{s.text}</p>
            </div>
          ))}
        </div>
        <div className="text-center mt-10">
          <Link
            href="/game"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-full border border-green-700/60 text-green-400 hover:bg-green-900/40 font-bold text-lg tracking-wide transition-colors"
          >
            Start Playing — it's free
          </Link>
        </div>
      </section>

      <footer className="text-center pb-8 text-white/20 text-xs">
        ♠ ♥ ♦ ♣ &nbsp; Felt — built for Design Build Ship · UChicago
      </footer>
    </div>
  )
}
