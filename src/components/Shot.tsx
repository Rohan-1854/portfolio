import { useState } from 'react';
import { Play } from 'lucide-react';
import type { Project } from '../data/projects';

/**
 * A screenshot of the real app that turns into a short recording when pressed.
 * Nothing but the picture is downloaded until then.
 */
export default function Shot({ p, eager = false }: { p: Project; eager?: boolean }) {
  const [playing, setPlaying] = useState(false);
  const { name, alt, still } = p.shots!;
  if (still) return <img src={`/shots/${name}-0.webp`} alt={alt[0]} width={1120} height={700} loading={eager ? 'eager' : 'lazy'} decoding="async" className="absolute inset-0 h-full w-full object-cover object-left-top" />;
  if (playing) {
    return (
      <video
        className="absolute inset-0 h-full w-full bg-black object-contain"
        src={`/shots/${name}.mp4`} poster={`/shots/${name}-0.webp`} aria-label={`Recording of ${p.title}`}
        autoPlay muted loop playsInline controls
      />
    );
  }
  return (
    <button onClick={() => setPlaying(true)} aria-label={`Play a short recording of ${p.title}`} className="group/shot absolute inset-0 h-full w-full overflow-hidden text-left">
      <img
        src={`/shots/${name}-0.webp`} alt={alt[0]} width={1120} height={700} loading={eager ? 'eager' : 'lazy'} decoding="async"
        className="h-full w-full bg-black object-contain transition-transform duration-700 group-hover/shot:scale-[1.03]"
      />
      <span className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-black/80 px-4 py-2 text-sm font-medium text-white transition group-hover/shot:bg-black sm:bottom-4 sm:left-4">
        <Play size={14} fill="currentColor" /> Watch it work
      </span>
    </button>
  );
}
