export function SplashScreen() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-6">
      <div className="absolute inset-0 bg-stadium-glow" />
      <div className="absolute inset-x-0 bottom-[-12%] h-56 rounded-full bg-[radial-gradient(circle,rgba(52,211,153,0.32),transparent_62%)] blur-3xl" />
      <div className="relative z-10 text-center">
        <p className="mb-3 text-xs uppercase tracking-[0.45em] text-white/40">Career Engine</p>
        <h1 className="font-display text-5xl font-bold uppercase tracking-[0.08em] text-white sm:text-7xl">
          Arena do Mestre
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm text-white/60 sm:text-base">
          Montando o vestiario, acendendo o estadio e carregando sua carreira.
        </p>
        <div className="mx-auto mt-8 h-1.5 w-56 overflow-hidden rounded-full bg-white/8">
          <div className="h-full w-28 rounded-full bg-[linear-gradient(90deg,var(--club-primary),var(--club-accent))] animate-shimmer" />
        </div>
      </div>
    </div>
  )
}
