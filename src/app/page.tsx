const features = [
  { number: "01", title: "Understand your area", description: "Explore location-based safety information with clear context about coverage, freshness, and uncertainty.", icon: "⌖" },
  { number: "02", title: "Compare your options", description: "Review route distance, estimated travel time, and available safety signals before you set off.", icon: "↗" },
  { number: "03", title: "Share what you know", description: "Submit community observations that can be reviewed and verified before they inform others.", icon: "＋" },
];

function Mark() {
  return <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#dff5ec] text-[#176b59]"><svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true"><path d="M12 2.8 19 5.5v5.7c0 4.6-2.9 8.1-7 10-4.1-1.9-7-5.4-7-10V5.5l7-2.7Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/><path d="m8.8 11.8 2.1 2.1 4.5-4.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg></span>;
}

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
        <a href="#" className="flex items-center gap-3" aria-label="SafePath home"><Mark/><span className="text-lg font-bold tracking-tight text-[#102c27]">SafePath<span className="text-[#31947b]">.</span></span></a>
        <nav className="hidden items-center gap-8 text-sm font-medium text-[#52645f] md:flex" aria-label="Main navigation">
          <a href="#how-it-works" className="transition hover:text-[#176b59]">How it works</a><a href="#principles" className="transition hover:text-[#176b59]">Our principles</a>
        </nav>
        <a href="#get-started" className="rounded-full bg-[#123a35] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1c594d]">Explore SafePath <span aria-hidden="true">↗</span></a>
      </header>

      <section className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-12 sm:px-8 sm:pt-20 lg:grid-cols-[1.03fr_.97fr] lg:gap-16 lg:pb-28">
        <div className="relative z-10">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#d8e9e1] bg-white px-3.5 py-2 text-xs font-semibold tracking-wide text-[#267466]"><span className="h-2 w-2 rounded-full bg-[#36a886]"/> A safer way to think about every journey</div>
          <h1 className="max-w-2xl text-5xl font-semibold leading-[1.08] tracking-[-0.055em] text-[#102c27] sm:text-6xl lg:text-[4.4rem]">Move through your city with <span className="text-[#31947b]">more confidence.</span></h1>
          <p className="mt-7 max-w-xl text-base leading-8 text-[#61716c] sm:text-lg">Understand local safety information, compare travel options, and stay connected to the people you trust. Built with Pakistan’s communities in mind.</p>
          <div id="get-started" className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a href="#how-it-works" className="inline-flex items-center justify-center gap-3 rounded-full bg-[#123a35] px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-[#123a35]/15 transition hover:-translate-y-0.5 hover:bg-[#1c594d]">Discover SafePath <span aria-hidden="true">→</span></a>
            <a href="#principles" className="inline-flex items-center justify-center rounded-full border border-[#d6e2dc] bg-white px-7 py-4 text-sm font-semibold text-[#29443d] transition hover:border-[#8db9a8]">Our approach</a>
          </div>
          <div className="mt-12 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-[#e4ece7] pt-6 text-xs font-medium text-[#71817a]"><span className="flex items-center gap-2"><span className="text-[#31947b]">✓</span> Context, not guarantees</span><span className="flex items-center gap-2"><span className="text-[#31947b]">✓</span> Privacy-conscious by design</span></div>
        </div>

        <div className="relative mx-auto w-full max-w-[560px]">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#dff2e9] blur-3xl"/>
          <div className="absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-[#e6f0e9] blur-3xl"/>
          <div className="relative rounded-[2rem] border border-white bg-white p-3 shadow-[0_28px_90px_rgba(15,55,44,0.13)] sm:p-4">
            <div className="flex items-center justify-between px-3 py-3"><div><p className="text-xs font-semibold uppercase tracking-[.16em] text-[#7b8b84]">SafePath preview</p><p className="mt-1 text-base font-bold text-[#173b32]">Explore your surroundings</p></div><span className="rounded-full bg-[#edf7f2] px-3 py-1.5 text-[10px] font-bold text-[#267466]">CONCEPT</span></div>
            <div className="relative h-[310px] overflow-hidden rounded-[1.4rem] bg-[#e9f0e9] sm:h-[350px]">
              <svg viewBox="0 0 520 360" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-label="Illustrative map pattern, not live geographic data">
                <rect width="520" height="360" fill="#eaf1e9"/><path d="M-20 70 540 270M-20 270 540 60M120 -20 300 390M390 -20 180 390" stroke="#fff" strokeWidth="23"/><path d="M-20 70 540 270M-20 270 540 60M120 -20 300 390M390 -20 180 390" stroke="#d6e2d7" strokeWidth="1.5" strokeDasharray="5 7"/><path d="M-10 180 Q100 120 180 190 T360 170 T540 210" fill="none" stroke="#a8d5c3" strokeWidth="13"/><path d="M-10 180 Q100 120 180 190 T360 170 T540 210" fill="none" stroke="#fff" strokeWidth="2"/>
                <g fill="#d8e8d9"><rect x="30" y="20" width="60" height="35" rx="7"/><rect x="210" y="20" width="85" height="40" rx="7"/><rect x="405" y="25" width="75" height="42" rx="7"/><rect x="30" y="285" width="95" height="45" rx="7"/><rect x="365" y="285" width="110" height="42" rx="7"/></g>
                <path d="M110 280 C145 240 165 205 225 205 S310 120 370 145 S420 205 460 120" fill="none" stroke="#2c9478" strokeWidth="5" strokeLinecap="round" strokeDasharray="1 0"/><circle cx="110" cy="280" r="9" fill="#fff" stroke="#2c9478" strokeWidth="4"/><circle cx="460" cy="120" r="9" fill="#fff" stroke="#2c9478" strokeWidth="4"/>
                <g><circle cx="260" cy="195" r="18" fill="#2c9478" opacity=".13"/><circle cx="260" cy="195" r="8" fill="#2c9478" stroke="white" strokeWidth="3"/></g>
              </svg>
              <div className="absolute left-4 top-4 rounded-xl border border-white/80 bg-white/90 px-3 py-2 shadow-sm backdrop-blur"><p className="text-[10px] font-semibold uppercase tracking-wider text-[#82918a]">Map status</p><p className="mt-0.5 text-xs font-bold text-[#29443d]">Illustrative preview</p></div>
              <div className="absolute bottom-4 left-4 right-4 rounded-2xl border border-white/80 bg-white/95 p-4 shadow-lg backdrop-blur">
                <div className="flex items-center justify-between"><div><p className="text-[10px] font-semibold uppercase tracking-wider text-[#84928c]">Route planning</p><p className="mt-1 text-sm font-bold text-[#183b32]">Compare before you go</p></div><span className="grid h-9 w-9 place-items-center rounded-full bg-[#e5f4ed] text-lg text-[#267466]">↗</span></div>
                <p className="mt-2 text-xs leading-5 text-[#71817a]">Route details and safety indicators will appear here when live services are connected.</p>
              </div>
            </div>
            <div className="flex items-center justify-between px-3 pb-1 pt-4 text-[10px] text-[#84928c]"><span>Designed for informed decisions</span><span>Pakistan</span></div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="border-y border-[#e6eee8] bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-xl"><p className="text-xs font-bold uppercase tracking-[.2em] text-[#31947b]">A clearer picture</p><h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#102c27] sm:text-4xl">Useful information for the moments that matter.</h2><p className="mt-4 leading-7 text-[#687a72]">SafePath brings location context, community knowledge, and journey planning into one considered experience.</p></div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">{features.map((feature) => <article key={feature.number} className="rounded-2xl border border-[#e6eee8] bg-[#fbfdfb] p-7 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-[#153d32]/5"><div className="flex items-center justify-between"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#e7f5ee] text-2xl text-[#267466]">{feature.icon}</span><span className="text-xs font-bold tracking-widest text-[#a1b1a8]">{feature.number}</span></div><h3 className="mt-7 text-lg font-bold text-[#193b32]">{feature.title}</h3><p className="mt-3 text-sm leading-7 text-[#71817a]">{feature.description}</p></article>)}</div>
        </div>
      </section>

      <section id="principles" className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[.8fr_1.2fr] lg:py-24">
        <div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#31947b]">Trust by design</p><h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#102c27] sm:text-4xl">Safety information deserves honesty.</h2></div>
        <div className="grid gap-6 sm:grid-cols-2"><div><h3 className="font-bold text-[#193b32]">No false guarantees</h3><p className="mt-2 text-sm leading-7 text-[#71817a]">A route indicator is not a promise. We will communicate uncertainty and encourage informed judgement.</p></div><div><h3 className="font-bold text-[#193b32]">Privacy comes first</h3><p className="mt-2 text-sm leading-7 text-[#71817a]">Sensitive personal details and emergency locations must remain private and access-controlled.</p></div><div><h3 className="font-bold text-[#193b32]">Evidence over assumptions</h3><p className="mt-2 text-sm leading-7 text-[#71817a]">Community reports need review, context, and clear status before they shape public information.</p></div><div><h3 className="font-bold text-[#193b32]">Freshness is visible</h3><p className="mt-2 text-sm leading-7 text-[#71817a]">People should be able to see when information was updated and how much data supports it.</p></div></div>
      </section>
      <footer className="bg-[#0b2624] text-white"><div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-9 sm:flex-row sm:items-center sm:justify-between sm:px-8"><div className="flex items-center gap-3"><span className="grid h-8 w-8 place-items-center rounded-lg bg-[#dff5ec] text-[#176b59]"><span className="text-sm">✳</span></span><span className="font-bold">SafePath Pakistan</span></div><p className="text-xs text-[#a8beb5]">Built for informed journeys. Safety information is not a guarantee of personal safety.</p><span className="text-xs text-[#a8beb5]">© {new Date().getFullYear()} SafePath</span></div></footer>
    </main>
  );
}
