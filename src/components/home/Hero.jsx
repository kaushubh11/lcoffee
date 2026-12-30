import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { heroSlides } from '../../data/coffeeData';

// Ken Burns scale runs in CSS so it works even when Framer Motion is reduced
const contentVariants = {
  hidden:  { opacity: 0, y: 20 },
  visible: (delay) => ({ opacity: 1, y: 0, transition: { duration: 0.7, delay, ease: [0.25, 0.46, 0.45, 0.94] } }),
  exit:    { opacity: 0, transition: { duration: 0.4 } },
};

const controlClass = `w-11 h-11 flex items-center justify-center border border-off-white/40 bg-matte-black/40 text-off-white
  hover:border-coffee-gold hover:text-coffee-gold transition-colors duration-200`;

const SlideBackground = React.memo(({ slide, isActive }) => (
  <div
    className={`absolute inset-0 transition-opacity duration-1000 ${isActive ? 'opacity-100' : 'opacity-0'}`}
    aria-hidden="true"
  >
    <img
      src={slide.image}
      alt=""
      role="presentation"
      width={1920}
      height={1080}
      fetchPriority={isActive ? 'high' : 'low'}
      loading={isActive ? 'eager' : 'lazy'}
      decoding="async"
      className={`w-full h-full object-cover ${isActive ? 'ken-burns' : ''}`}
    />
    <div className="absolute inset-0 bg-gradient-to-r from-[#121212]/85 via-[#121212]/50 to-transparent" />
    <div
      className="absolute inset-0"
      style={{ background: 'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.55) 100%)' }}
    />
  </div>
));

const Hero = () => {
  const [current, setCurrent] = useState(0);
  const [paused,  setPaused]  = useState(false);
  const reduced = useReducedMotion();
  // Photos drift slightly against the pointer
  const x = useSpring(useMotionValue(0), { stiffness: 60, damping: 20 });
  const y = useSpring(useMotionValue(0), { stiffness: 60, damping: 20 });
  const total = heroSlides.length;

  const goNext = useCallback(() => setCurrent(c => (c + 1) % total), [total]);
  const goPrev = useCallback(() => setCurrent(c => (c - 1 + total) % total), [total]);

  const onPointerMove = (e) => {
    if (reduced || e.pointerType !== 'mouse') return;
    x.set((0.5 - e.clientX / window.innerWidth) * 28);
    y.set((0.5 - e.clientY / window.innerHeight) * 20);
  };

  // Arrow key navigation (only when not typing in an input/textarea)
  useEffect(() => {
    const onKey = (e) => {
      if (
        document.activeElement &&
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)
      ) {
        return;
      }
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft')  goPrev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goNext, goPrev]);

  const slide = heroSlides[current];

  return (
    <motion.section
      id="home"
      onPointerMove={onPointerMove}
      onPanEnd={(_e, { offset }) => { if (Math.abs(offset.x) > 60 && Math.abs(offset.x) > Math.abs(offset.y)) (offset.x < 0 ? goNext : goPrev)(); }}
      className="relative h-[88svh] min-h-[560px] overflow-hidden touch-pan-y"
      aria-label="Hero carousel"
      aria-roledescription="carousel"
    >
      {/* All backgrounds render simultaneously — only active one is visible.
          This pre-loads the next image so the crossfade is instant. */}
      <motion.div className="absolute -inset-4" style={{ x, y }}>
        {heroSlides.map((s, i) => <SlideBackground key={s.id} slide={s} isActive={i === current} />)}
      </motion.div>

      {/* Slide content */}
      <div className="relative z-10 h-full flex items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-2xl">
            <AnimatePresence mode="wait">
              <motion.div key={current} className="flex flex-col gap-4 sm:gap-5">
                <motion.p custom={0} variants={contentVariants} initial="hidden" animate="visible" exit="exit"
                  className="font-playfair italic text-[#C5A880] text-xs tracking-[0.25em] uppercase">
                  {slide.label}
                </motion.p>

                <motion.h1 custom={0.12} variants={contentVariants} initial="hidden" animate="visible" exit="exit"
                  className="font-playfair font-bold text-[#F5F1E8] text-4xl sm:text-5xl md:text-6xl lg:text-7xl leading-[1.05] whitespace-pre-line">
                  {slide.heading}
                </motion.h1>

                <motion.p custom={0.24} variants={contentVariants} initial="hidden" animate="visible" exit="exit"
                  className="font-jakarta font-light text-[#F5F1E8]/70 text-sm sm:text-base leading-relaxed max-w-lg">
                  {slide.subheading}
                </motion.p>

                <motion.div custom={0.36} variants={contentVariants} initial="hidden" animate="visible" exit="exit"
                  className="flex flex-wrap gap-3 sm:gap-4 pt-2">
                  {/* EXPLORE MORE → /about */}
                  <Link
                    to="/about"
                    className="inline-flex items-center px-6 sm:px-8 py-3 sm:py-3.5 bg-[#C5A880] text-[#121212]
                               font-jakarta font-bold text-xs tracking-[0.18em] uppercase
                               transition-all duration-300 hover:bg-[#D4A373]
                               focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A880]"
                  >
                    EXPLORE MORE
                  </Link>
                  {/* VIEW MENU → /menu (delivery is not live yet) */}
                  <Link
                    to="/menu"
                    className="inline-flex items-center px-6 sm:px-8 py-3 sm:py-3.5 border border-[#F5F1E8]/40 text-[#F5F1E8]
                               font-jakarta font-bold text-xs tracking-[0.18em] uppercase
                               transition-all duration-300 hover:border-[#C5A880] hover:text-[#C5A880]
                               focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A880]"
                  >
                    VIEW MENU
                  </Link>
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Slide timers double as slide buttons */}
      <div className="absolute bottom-6 lg:bottom-24 inset-x-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex gap-2 sm:gap-3" role="group" aria-label="Choose a slide">
            {heroSlides.map((s, i) => (
              <button key={s.id} type="button" aria-current={i === current} aria-label={`Go to slide ${i + 1}`} onClick={() => setCurrent(i)}
                className="group w-12 sm:w-20 h-11 flex items-center">
                <span className="block w-full h-[3px] bg-off-white/30 group-hover:bg-off-white/50 overflow-hidden transition-colors">
                  {i === current && (
                    <span key={current} onAnimationEnd={goNext} style={{ animationPlayState: paused ? 'paused' : 'running' }}
                      className={`block h-full bg-coffee-gold ${reduced ? '' : 'slide-timer'}`} />
                  )}
                </span>
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            {!reduced && (
              <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play slideshow' : 'Pause slideshow'} className={controlClass}>
                {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
              </button>
            )}
            <button type="button" onClick={goPrev} aria-label="Previous slide" className={controlClass}><ChevronLeft size={18} aria-hidden="true" /></button>
            <button type="button" onClick={goNext} aria-label="Next slide" className={controlClass}><ChevronRight size={18} aria-hidden="true" /></button>
          </div>
        </div>
      </div>
    </motion.section>
  );
};

export default Hero;
