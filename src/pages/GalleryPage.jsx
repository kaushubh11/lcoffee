import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Maximize2 } from 'lucide-react';
import PageHero from '../components/common/PageHero';
import BookingCTA from '../components/common/BookingCTA';
import GalleryLightbox from '../components/common/GalleryLightbox';
import { useContent } from '../context/ContentContext';

const GalleryPage = () => {
  const { fullGalleryItems } = useContent();
  const categories = ['All', ...new Set(fullGalleryItems.map((item) => item.category))];
  const [activeCategory, setActiveCategory] = useState('All');
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const tileRefs = useRef({});

  // Filter gallery items based on active tab
  const filteredItems =
    activeCategory === 'All'
      ? fullGalleryItems
      : fullGalleryItems.filter((item) => item.category === activeCategory);

  const setTileRef = (index, element) => {
    if (element) {
      tileRefs.current[index] = element;
    }
  };

  const activeTriggerRef = {
    current: lightboxIndex !== null ? tileRefs.current[lightboxIndex] : null,
  };

  return (
    <>
      <PageHero
        label="OUR VISUAL ARCHIVE"
        heading="Captured Coffee Moments"
        breadcrumb={[{ label: 'Gallery', to: null }]}
      />

      <section className="bg-[#121212] py-20 lg:py-28" aria-label="Photo gallery collection">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Category Filter Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-14" role="tablist" aria-label="Gallery categories">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat}
                onClick={() => {
                  setActiveCategory(cat);
                  setLightboxIndex(null);
                }}
                className={`px-5 py-2.5 font-jakarta text-xs uppercase tracking-wider transition-all duration-200 border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A880] ${
                  activeCategory === cat
                    ? 'bg-[#C5A880] text-[#121212] border-[#C5A880] font-bold shadow-lg shadow-[#C5A880]/20'
                    : 'bg-[#181818] text-[#A5A5A5] border-[#2A2A2A] hover:border-[#C5A880]/50 hover:text-[#F5F1E8]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Gallery Asymmetric Grid */}
          <motion.div
            layout
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 auto-rows-[180px] sm:auto-rows-[220px] lg:auto-rows-[250px]"
          >
            <AnimatePresence>
              {filteredItems.map((item, idx) => (
                <motion.button
                  ref={(el) => setTileRef(idx, el)}
                  type="button"
                  layout
                  key={item.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.35 }}
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`Open ${item.title || item.category} image in full view`}
                  className="group relative overflow-hidden bg-[#181818] border border-[#2A2A2A] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A880] cursor-pointer"
                  style={{ gridRow: `span ${item.span || 1}` }}
                >
                  <img
                    src={item.image}
                    alt={item.title || item.category}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-[#121212]/40 group-hover:bg-[#121212]/15 transition-colors duration-300" aria-hidden="true" />

                  {/* Hover Caption */}
                  <div className="absolute inset-0 p-4 sm:p-5 flex flex-col justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="flex justify-end">
                      <span className="w-8 h-8 flex items-center justify-center bg-[#181818]/90 text-[#C5A880] border border-[#C5A880]/40">
                        <Maximize2 size={14} aria-hidden="true" />
                      </span>
                    </div>
                    <div>
                      <span className="inline-block bg-[#C5A880] text-[#121212] font-jakarta font-bold text-[8px] tracking-[0.16em] uppercase px-2 py-0.5 mb-1">
                        {item.category}
                      </span>
                      <h4 className="font-playfair text-[#F5F1E8] text-sm sm:text-base font-semibold">
                        {item.title}
                      </h4>
                    </div>
                  </div>
                </motion.button>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* Unified Reusable Lightbox Modal */}
      <GalleryLightbox
        items={filteredItems}
        currentIndex={lightboxIndex}
        isOpen={lightboxIndex !== null}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(newIdx) => setLightboxIndex(newIdx)}
        triggerRef={activeTriggerRef}
      />

      {/* Pre-footer Booking Banner */}
      <BookingCTA />
    </>
  );
};

export default GalleryPage;
