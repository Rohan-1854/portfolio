import SoundToggle from './SoundToggle';

const LINKS = [
  ['/recruiter', 'Recruiter view'], ['/writeups', 'Write-ups'], ['/challenge', 'Hack this site'], ['/security', 'How this site is secured'],
];

export default function SiteLinks({ className = '' }: { className?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-x-6 gap-y-3 ${className}`}>
      {LINKS.map(([href, label]) => <a key={href} href={href} className="transition hover:text-sand-50">{label}</a>)}
      <SoundToggle label />
    </div>
  );
}
