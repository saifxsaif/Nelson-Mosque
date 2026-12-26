/**
 * Temporary placeholder home page. The real homepage is implemented in a
 * later task (P1-25 onward). It deliberately shows no prayer times or
 * other unverified values.
 */
export default function Home() {
  return (
    <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-7xl flex-1 px-5 py-16 sm:px-6 lg:px-8">
      <p className="text-sm font-semibold text-on-surface-variant">Nelson Islamic Community</p>
      <h1 className="mt-3 font-display text-4xl font-semibold text-deep-forest-green">Nelson Masjid</h1>
      <p className="mt-4 max-w-2xl text-base leading-7 text-on-surface-variant">
        The homepage is under construction. Prayer times will appear here once the masjid has approved them.
      </p>
    </main>
  );
}
