import { useSyncExternalStore } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { soundOn, toggleSound } from '../lib/sound';

const subscribe = (cb: () => void) => {
  window.addEventListener('soundchange', cb);
  return () => window.removeEventListener('soundchange', cb);
};

export default function SoundToggle({ label = false, className = '' }: { label?: boolean; className?: string }) {
  const on = useSyncExternalStore(subscribe, soundOn);
  const Icon = on ? Volume2 : VolumeX;
  return (
    <button
      onClick={toggleSound}
      aria-pressed={on}
      aria-label="Sound"
      title={on ? 'Turn sound off' : 'Turn sound on'}
      className={label ? `tap inline-flex items-center gap-2 transition hover:text-sand-50 ${className}` : `tap h-8 w-8 items-center justify-center rounded-full border border-sand-200/15 text-sand-300 transition hover:border-sand-300/40 hover:text-sand-50 ${className}`}
    >
      <Icon size={14} /> {label && (on ? 'Sound on' : 'Sound off')}
    </button>
  );
}
