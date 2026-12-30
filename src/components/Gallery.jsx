import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Maximize2 } from 'lucide-react';
import GalleryLightbox from './GalleryLightbox';
import { useContent } from '../context/ContentContext';
import { viewport } from '../utils/animations';

const GalleryTile = ({ item, index, onOpen, setTileRef }) => (
  <motion.button
    ref={(el) => setTileRef(index, el)}
    type="button"
    initial={{ opacity: 0, y: 28 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={viewport}
    transition={{ duration: 0.65, delay: index * 0.07, ease: [0.25, 0.46, 0.45, 0.94] }}
    onClick={() => onOpen(index)}
    aria-label={`Open ${item.title || item.category} image in full view`}
    className="group relative overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A880] cursor-pointer"
    style={{ gridRow: `span ${item.span || 1}` }}
  >
    <img
      src={item.image}
      alt={item.title || item.category}
      loading="lazy"
      decoding="async"
      className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-110"
    />
    <div className="absolute inset-0 bg-[#121212]/50 transition-opacity duration-300 group-hover:bg-[#121212]/25" aria-hidden="true" />

    {/* Top Right Zoom Icon Indicator on hover */}
    <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
      <span className="w-8 h-8 flex items-center justify-center bg-[#181818]/90 text-[#C5A880] border border-[#C5A880]/50 shadow">
        <Maximize2 size={13} aria-hidden="true" />
      </span>
    </div>

    {/* Bottom Caption */}
    <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5">
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={viewport}
        transition={{ duration: 0.5, delay: index * 0.07 + 0.2 }}
        className="flex flex-col gap-1"
      >
        <div className="flex items-center gap-2">
          <span className="w-3 h-0.5 bg-[#C5A880]" aria-hidden="true" />
          <span className="font-jakarta font-semibold text-[#F5F1E8] text-[10px] sm:text-xs tracking-[0.15em] uppercase">
            {item.category}
          </span>
        </div>
        {item.title && (
          <p className="font-playfair text-[#F5F1E8]/90 text-xs sm:text-sm font-semibold truncate">
            {item.title}
          </p>
        )}
      </motion.div>
    </div>
  </motion.button>
);

const Gallery = () => {
  const { galleryItems } = useContent();
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const tileRefs = useRef({});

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
      <section id="gallery" className="bg-[#181818] py-20 lg:py-28" aria-labelledby="gallery-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewport}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 font-playfair italic text-[#C5A880] text-xs tracking-[0.2em] uppercase mb-4"
            >
              <span className="w-5 h-px bg-[#C5A880]" aria-hidden="true" />
              OUR GALLERY
              <span className="w-5 h-px bg-[#C5A880]" aria-hidden="true" />
            </motion.p>
            <motion.h2
              id="gallery-heading"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewport}
              transition={{ duration: 0.65, delay: 0.1 }}
              className="font-playfair font-bold text-[#F5F1E8] text-3xl sm:text-4xl lg:text-5xl"
            >
              Captured Moments
            </motion.h2>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 auto-rows-[160px] sm:auto-rows-[200px] lg:auto-rows-[220px]">
            {galleryItems.map((item, i) => (
              <GalleryTile
                key={item.id}
                item={item}
                index={i}
                onOpen={(idx) => setLightboxIndex(idx)}
                setTileRef={setTileRef}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Accessible Reusable Lightbox */}
      <GalleryLightbox
        items={galleryItems}
        currentIndex={lightboxIndex}
        isOpen={lightboxIndex !== null}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(newIdx) => setLightboxIndex(newIdx)}
        triggerRef={activeTriggerRef}
      />
    </>
  );
};

export default Gallery;
