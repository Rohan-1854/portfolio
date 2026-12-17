// Page-wide ambient layer: slow drifting light blobs behind the glass.
export default function Background() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-ink-900 transition-colors duration-500">
      <div className="absolute -left-40 top-[-10%] h-[55vmax] w-[55vmax] animate-drift rounded-full bg-sand-400/[0.10] blur-[120px]" />
      <div
        className="absolute -right-40 top-[30%] h-[45vmax] w-[45vmax] animate-drift rounded-full bg-clay-500/[0.09] blur-[120px]"
        style={{ animationDelay: '-7s', animationDuration: '28s' }}
      />
      <div
        className="absolute bottom-[-20%] left-[20%] h-[50vmax] w-[50vmax] animate-drift rounded-full bg-sand-200/[0.06] blur-[140px]"
        style={{ animationDelay: '-14s', animationDuration: '34s' }}
      />
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            'linear-gradient(rgb(var(--sand-200)) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--sand-200)) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
        }}
      />
    </div>
  );
}
