import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import { ArrowUp } from 'lucide-react';

// Appears once a guest has scrolled: a progress ring that returns to the top,
// and on phones a booking button that stays within thumb reach.
const ScrollTools = () => {
  const { scrollY, scrollYProgress } = useScroll();
  const [shown, setShown] = useState(false);
  const { pathname } = useLocation();
  const reduced = useReducedMotion();
  useMotionValueEvent(scrollY, 'change', (y) => setShown(y > 700));
  const booking = pathname === '/reservation' || pathname === '/book-table';

  return (
    <AnimatePresence>
      {shown && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-30 flex items-center gap-3">
          {!booking && (
            <Link to="/reservation" className="lg:hidden px-6 h-12 flex items-center bg-coffee-gold text-matte-black font-jakarta font-bold text-sm shadow-xl">
              Book a table
            </Link>
          )}
          <button type="button" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' })}
            className="relative w-12 h-12 flex items-center justify-center rounded-full bg-charcoal text-coffee-gold shadow-xl hover:bg-secondary-dark transition-colors">
            <svg viewBox="0 0 48 48" className="absolute inset-0 -rotate-90" fill="none" strokeWidth="2" aria-hidden="true">
              <circle cx="24" cy="24" r="22" stroke="#3A3A3A" />
              <motion.circle cx="24" cy="24" r="22" stroke="currentColor" style={{ pathLength: scrollYProgress }} />
            </svg>
            <ArrowUp size={18} aria-hidden="true" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ScrollTools;
