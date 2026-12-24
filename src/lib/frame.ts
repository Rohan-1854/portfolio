/** Runs `draw(seconds)` every frame, but only while `el` is on screen.
 *  With reduced motion it draws a single still frame (again on resize/theme change),
 *  waiting for `loaded` first. */
export function animateWhileVisible(el: HTMLElement, draw: (t: number) => void, loaded: () => boolean = () => true) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) {
    const still = () => draw(4);
    const wait = setInterval(() => {
      if (!loaded()) return;
      clearInterval(wait);
      still();
    }, 150);
    window.addEventListener('resize', still);
    window.addEventListener('themechange', still);
    return () => {
      clearInterval(wait);
      window.removeEventListener('resize', still);
      window.removeEventListener('themechange', still);
    };
  }
  let raf = 0;
  const loop = (ms: number) => {
    draw(ms / 1000);
    raf = requestAnimationFrame(loop);
  };
  const io = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(raf);
    if (e.isIntersecting) raf = requestAnimationFrame(loop);
  });
  io.observe(el);
  return () => {
    io.disconnect();
    cancelAnimationFrame(raf);
  };
}

/** Sizes a canvas to its box and returns its CSS size. Cheap to call when nothing changed. */
export function fitCanvas(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const bw = Math.round(w * dpr), bh = Math.round(h * dpr);
  if (canvas.width !== bw || canvas.height !== bh) {
    canvas.width = bw;
    canvas.height = bh;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { w, h };
}
