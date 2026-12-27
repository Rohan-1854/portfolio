import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import Loader from './components/Loader';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Interlude from './components/Interlude';
import ScamDemo from './components/ScamDemo';
import About from './components/About';
import Experience from './components/Experience';
import Projects from './components/Projects';
import Skills from './components/Skills';
import Certifications from './components/Certifications';
import Achievements from './components/Achievements';
import Contact from './components/Contact';
import Footer from './components/Footer';
import Cursor from './components/Cursor';
import CommandPalette from './components/CommandPalette';
import Background from './components/Background';
import ChatWidget from './components/ChatWidget';
import Terminal from './components/Terminal';
import { initSmoothScroll } from './lib/scroll';

function introSeen() {
  try { return sessionStorage.getItem('intro') === '1'; } catch { return false; }
}

export default function App() {
  // the opening titles play once per visit, and not when arriving at a section
  const [loading, setLoading] = useState(() => !location.hash && !introSeen());
  const [paletteOpen, setPaletteOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 25 });

  useEffect(() => initSmoothScroll(), []);

  useEffect(() => {
    const t = setTimeout(() => {
      setLoading(false);
      try { sessionStorage.setItem('intro', '1'); } catch { /* storage unavailable */ }
    }, 1900);
    return () => clearTimeout(t);
  }, []);

  // /#projects from another page: the section only exists once React has rendered
  useEffect(() => {
    if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="grain relative overflow-x-clip">
      <AnimatePresence>{loading && <Loader key="loader" />}</AnimatePresence>
      <motion.div
        className="fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-gradient-to-r from-sand-300 via-sand-400 to-clay-400"
        style={{ scaleX: progress }}
      />
      <Background />
      <div aria-hidden className="vignette" />
      <Cursor />
      <Navbar onOpenPalette={() => setPaletteOpen(true)} />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <main tabIndex={-1} className="outline-none focus-visible:ring-0 focus-visible:ring-offset-0">
        <Hero ready={!loading} />
        <Interlude />
        <ScamDemo />
        <Projects />
        <About />
        <Experience />
        <Skills />
        <Certifications />
        <Achievements />
        <Contact />
      </main>
      <Footer />
      <ChatWidget />
      <Terminal />
    </div>
  );
}
