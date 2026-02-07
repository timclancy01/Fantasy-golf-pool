import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-900 to-brand-700">
      <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <span className="text-white text-xl font-bold">
          Fantasy Golf Pool
        </span>
        <div className="flex gap-3">
          <Link
            href="/sign-in"
            className="text-white/80 hover:text-white px-4 py-2 text-sm font-medium transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/sign-up"
            className="bg-white text-brand-800 px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-100 transition-colors"
          >
            Sign Up
          </Link>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 pt-24 pb-16 text-center">
        <h1 className="text-5xl md:text-6xl font-bold text-white leading-tight">
          Pick Your Golfers.
          <br />
          <span className="text-brand-200">Win Your Pool.</span>
        </h1>

        <p className="mt-6 text-lg text-brand-100/80 max-w-2xl mx-auto">
          Create or join a pool for any major championship. Select one golfer
          from each of six tiers and track their hole-by-hole performance
          in real time.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/sign-up"
            className="bg-white text-brand-800 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-gray-100 transition-colors"
          >
            Get Started
          </Link>
          <Link
            href="/sign-in"
            className="border-2 border-white/30 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:border-white/60 transition-colors"
          >
            Join a Pool
          </Link>
        </div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
          <div className="bg-white/10 backdrop-blur rounded-xl p-6">
            <div className="text-3xl mb-3">🏌️</div>
            <h3 className="text-white font-semibold text-lg">6 Tiers of Talent</h3>
            <p className="text-brand-100/70 mt-2 text-sm">
              Golfers are ranked into tiers A through F. Pick one from each
              tier to build your dream squad of six.
            </p>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-xl p-6">
            <div className="text-3xl mb-3">📊</div>
            <h3 className="text-white font-semibold text-lg">Live Scoring</h3>
            <p className="text-brand-100/70 mt-2 text-sm">
              Track every stroke on every hole in real time. Watch your
              team&apos;s score update as the tournament unfolds.
            </p>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-xl p-6">
            <div className="text-3xl mb-3">🏆</div>
            <h3 className="text-white font-semibold text-lg">Pool Leaderboard</h3>
            <p className="text-brand-100/70 mt-2 text-sm">
              Compete against friends with a live leaderboard. See exactly
              where you stand and which picks are paying off.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
