import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';

// Header photo for each section, by the first part of the address
const photo = (id) => `https://images.unsplash.com/photo-${id}?w=1600&q=70&auto=format&fit=crop`;
const DEFAULT_PHOTO = photo('1501339847302-ac426a4a7cbb');
const PHOTOS = {
  menu: photo('1495474472287-4d71bcdd2085'),
  about: photo('1442512595331-e89e73853f31'),
  history: photo('1442512595331-e89e73853f31'),
  blog: photo('1509042239860-f550ce710b93'),
};

// Reusable inner-page header banner.
// All route-based pages (except Home) use this to display their title
// with a consistent dark background and optional breadcrumb trail.
const PageHero = ({ label, heading, breadcrumb }) => {
  const section = useLocation().pathname.split('/')[1].split('-')[0];
  return (
  <section className="relative overflow-hidden bg-[#181818] border-b border-[#2A2A2A] pt-32 pb-14 lg:pt-40 lg:pb-20">
    <motion.img src={PHOTOS[section] ?? DEFAULT_PHOTO} alt="" initial={{ scale: 1.08 }} animate={{ scale: 1 }} transition={{ duration: 1.6, ease: 'easeOut' }}
      className="absolute inset-0 w-full h-full object-cover" />
    <div className="absolute inset-0 bg-gradient-to-t from-matte-black via-matte-black/80 to-matte-black/65" aria-hidden="true" />

    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
        className="inline-flex items-center gap-2 font-playfair italic text-[#C5A880] text-xs tracking-[0.2em] uppercase mb-4"
      >
        <span className="w-5 h-px bg-[#C5A880]" aria-hidden="true" />
        {label}
        <span className="w-5 h-px bg-[#C5A880]" aria-hidden="true" />
      </motion.p>

      <motion.h1
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: 0.08 }}
        className="font-playfair font-bold text-[#F5F1E8] text-3xl sm:text-4xl lg:text-5xl xl:text-6xl leading-[1.1]"
      >
        {heading}
      </motion.h1>

      {/* Breadcrumb navigation */}
      {breadcrumb && (
        <motion.nav
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex items-center justify-center gap-2 mt-5 text-[#D0D0D0] text-sm font-jakarta"
          aria-label="Breadcrumb"
        >
          <Link to="/" className="hover:text-[#C5A880] transition-colors duration-200 focus-visible:text-[#C5A880]">
            Home
          </Link>
          {breadcrumb.map((crumb, i) => (
            <React.Fragment key={crumb.label}>
              <span aria-hidden="true">/</span>
              {crumb.to ? (
                <Link to={crumb.to} className="hover:text-[#C5A880] transition-colors duration-200 focus-visible:text-[#C5A880]">
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-[#F5F1E8]/70">{crumb.label}</span>
              )}
            </React.Fragment>
          ))}
        </motion.nav>
      )}
    </div>
  </section>
  );
};

export default PageHero;
