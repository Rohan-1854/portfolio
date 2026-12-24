// Four quality levels, chosen from the device and lowered if frames stay slow.
//   3 full resolution, all film effects   2 slightly lower resolution
//   1 no film effects, fewer particles    0 also no frosted-glass blur
// It never goes back up during a visit, so the picture doesn't keep changing.
// Add ?quality=0..3 to the address to fix a level while testing.
export type Quality = 0 | 1 | 2 | 3;

const forced = new URLSearchParams(location.search).get('quality');
const fixed = forced && /^[0-3]$/.test(forced) ? (Number(forced) as Quality) : null;

function guess(): Quality {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return 1;
  const memory = nav.deviceMemory ?? 8, cores = nav.hardwareConcurrency || 8;
  return memory <= 2 || cores <= 2 ? 1 : memory <= 4 && cores <= 4 ? 2 : 3;
}

let level: Quality = fixed ?? guess();
const apply = () => { document.documentElement.dataset.quality = String(level); };
apply();

export const quality = () => level;

let slow = 0, settle = 0;
/** Reports how long a frame took, in ms. Pauses (hidden tab, loading) are ignored. */
export function reportFrame(dt: number) {
  if (fixed !== null || level === 0 || dt <= 0 || dt > 200) return;
  if (settle > 0) { settle--; return; }
  slow = dt > 30 ? slow + 1 : Math.max(0, slow - 1);
  if (slow < 45) return;
  level = (level - 1) as Quality;
  slow = 0;
  settle = 60; // let the new level take effect before judging it
  apply();
}
