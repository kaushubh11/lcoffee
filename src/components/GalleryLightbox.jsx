import React, { useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';

/**
 * Returns a high-resolution version of an Unsplash image URL.
 */
const getHighResImageUrl = (url) => {
  if (!url) return '';
  return url
    .replace(/w=\d+/, 'w=1800')
    .replace(/q=\d+/, 'q=85');
};

/**
 * Accessible, responsive Image Lightbox Modal for L'Coffee
 *
 * Features:
 * - High-resolution aspect-ratio-preserved image display (object-contain)
 * - Dark & gold themed presentation matching L'Coffee aesthetic
 * - Smooth Framer Motion entrance & exit animations (respects prefers-reduced-motion)
 * - Navigation: Next / Prev buttons with wrap-around, ArrowLeft / ArrowRight keyboard navigation
 * - Closing: Close button, Backdrop click (outside content), Escape key
 * - Accessibility: role="dialog", aria-modal="true", focus trap, focus restoration to triggering element
 * - Body scroll lock & cleanup
 */
const GalleryLightbox = ({
  items = [],
  currentIndex = null,
  isOpen = false,
  onClose,
  onNavigate,
  triggerRef = null,
}) => {
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const lastActiveElementRef = useRef(null);

  const total = items.length;
  const hasItems = total > 0 && currentIndex !== null && currentIndex >= 0 && currentIndex < total;
  const currentItem = hasItems ? items[currentIndex] : null;

  // Navigation handlers
  const handleNext = useCallback(() => {
    if (!hasItems || !onNavigate) return;
    const nextIdx = (currentIndex + 1) % total;
    onNavigate(nextIdx);
  }, [hasItems, onNavigate, currentIndex, total]);

  const handlePrev = useCallback(() => {
    if (!hasItems || !onNavigate) return;
    const prevIdx = (currentIndex - 1 + total) % total;
    onNavigate(prevIdx);
  }, [hasItems, onNavigate, currentIndex, total]);

  // Handle keyboard events (Escape, ArrowLeft, ArrowRight, Focus trap Tab)
  useEffect(() => {
    if (!isOpen) return;

    // Save previous active element for focus restoration if triggerRef not provided
    lastActiveElementRef.current = document.activeElement;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
        return;
      }

      // Focus trap for Tab key inside the modal
      if (e.key === 'Tab' && dialogRef.current) {
        const focusableElements = dialogRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
          // Shift + Tab
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          // Tab
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    // Lock body scroll
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Move focus into the modal close button
    const focusTimer = setTimeout(() => {
      if (closeBtnRef.current) {
        closeBtnRef.current.focus();
      }
    }, 50);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
      clearTimeout(focusTimer);

      // Restore focus to triggering element
      const elementToFocus = triggerRef?.current || lastActiveElementRef.current;
      if (elementToFocus && typeof elementToFocus.focus === 'function') {
        elementToFocus.focus();
      }
    };
  }, [isOpen, onClose, handleNext, handlePrev, triggerRef]);

  if (!isOpen || !currentItem) return null;

  // Check prefers-reduced-motion
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const overlayVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: prefersReducedMotion ? 0.05 : 0.25 } },
    exit: { opacity: 0, transition: { duration: prefersReducedMotion ? 0.05 : 0.2 } },
  };

  const modalVariants = {
    hidden: { opacity: 0, scale: prefersReducedMotion ? 1 : 0.94 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: prefersReducedMotion ? 0.05 : 0.28,
        ease: [0.25, 0.46, 0.45, 0.94],
      },
    },
    exit: {
      opacity: 0,
      scale: prefersReducedMotion ? 1 : 0.94,
      transition: { duration: prefersReducedMotion ? 0.05 : 0.2 },
    },
  };

  const imageTitle = currentItem.title || currentItem.category || 'Coffee Photograph';
  const highResSrc = getHighResImageUrl(currentItem.image);

  return (
    <AnimatePresence>
      <motion.div
        key="gallery-lightbox-overlay"
        ref={dialogRef}
        variants={overlayVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        role="dialog"
        aria-modal="true"
        aria-label={`Image lightbox: ${imageTitle}`}
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 lg:p-8 bg-black/92 backdrop-blur-md"
        onClick={onClose}
      >
        {/* Backdrop click indicator — click outside closes */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true" />

        {/* Top Floating Controls Bar */}
        <div
          className="absolute top-3 sm:top-5 right-3 sm:right-6 z-30 flex items-center gap-3"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close Button */}
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close lightbox"
            className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center bg-[#181818]/90 border border-[#2A2A2A] text-[#F5F1E8]/80 hover:text-[#C5A880] hover:border-[#C5A880] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A880]"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        {/* Previous Image Button (Desktop/Tablet) */}
        {total > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }}
            aria-label="Previous image"
            className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-30 w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center bg-[#181818]/90 border border-[#2A2A2A] text-[#F5F1E8]/80 hover:text-[#C5A880] hover:border-[#C5A880] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A880]"
          >
            <ChevronLeft size={24} aria-hidden="true" />
          </button>
        )}

        {/* Next Image Button (Desktop/Tablet) */}
        {total > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
            aria-label="Next image"
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-30 w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center bg-[#181818]/90 border border-[#2A2A2A] text-[#F5F1E8]/80 hover:text-[#C5A880] hover:border-[#C5A880] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A880]"
          >
            <ChevronRight size={24} aria-hidden="true" />
          </button>
        )}

        {/* Lightbox Content Container — Click inside will NOT close */}
        <motion.div
          key={`lightbox-card-${currentItem.id}-${currentIndex}`}
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={(e) => e.stopPropagation()}
          className="relative max-w-5xl w-full max-h-[90vh] flex flex-col bg-[#181818] border border-[#2A2A2A] shadow-2xl overflow-hidden"
        >
          {/* Main Photo Area */}
          <div className="relative flex-1 max-h-[72vh] sm:max-h-[75vh] bg-[#0c0c0c] flex items-center justify-center overflow-hidden p-2 sm:p-4">
            <img
              src={highResSrc}
              alt={imageTitle}
              className="max-h-[68vh] sm:max-h-[72vh] w-auto max-w-full object-contain select-none"
              loading="eager"
            />
          </div>

          {/* Bottom Caption & Meta Row */}
          <div className="px-5 py-4 sm:px-6 sm:py-4.5 bg-[#181818] border-t border-[#2A2A2A] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-3.5 h-0.5 bg-[#C5A880]" aria-hidden="true" />
                <span className="font-jakarta text-[#C5A880] text-[10px] font-bold tracking-[0.16em] uppercase">
                  {currentItem.category || 'Specialty Coffee'}
                </span>
              </div>
              <h3 className="font-playfair text-[#F5F1E8] text-base sm:text-lg font-semibold leading-snug">
                {imageTitle}
              </h3>
            </div>

            {/* Counter and mobile navigation controls */}
            <div className="flex items-center justify-between sm:justify-end gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#2A2A2A]/50">
              <span className="font-jakarta text-[#A5A5A5] text-xs font-medium tracking-wider">
                {currentIndex + 1} / {total}
              </span>

              {/* Mobile Prev/Next helper buttons */}
              {total > 1 && (
                <div className="flex sm:hidden items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous image"
                    className="w-8 h-8 flex items-center justify-center border border-[#2A2A2A] text-[#F5F1E8] hover:text-[#C5A880]"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next image"
                    className="w-8 h-8 flex items-center justify-center border border-[#2A2A2A] text-[#F5F1E8] hover:text-[#C5A880]"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default GalleryLightbox;
