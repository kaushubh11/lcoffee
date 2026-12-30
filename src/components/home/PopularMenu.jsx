import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import MenuList from '../common/MenuList';
import { useContent } from '../../context/ContentContext';
import { viewport } from '../../lib/animations';

const PopularMenu = () => {
  const { popularItems } = useContent();
  if (!popularItems.length) return null;

  return (
    <section id="menu" className="bg-[#181818] py-20 lg:py-28" aria-labelledby="menu-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <motion.p initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={viewport} transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 font-playfair italic text-[#C5A880] text-xs tracking-[0.2em] uppercase mb-4">
            <span className="w-5 h-px bg-[#C5A880]" aria-hidden="true" />POPULAR MENU<span className="w-5 h-px bg-[#C5A880]" aria-hidden="true" />
          </motion.p>
          <motion.h2 id="menu-heading" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={viewport} transition={{ duration: 0.65, delay: 0.1 }}
            className="font-playfair font-bold text-[#F5F1E8] text-3xl sm:text-4xl lg:text-5xl mb-4">
            Explore Our Signature Selection
          </motion.h2>
          <motion.div initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={viewport} transition={{ duration: 0.7, delay: 0.2 }}
            className="w-16 h-0.5 bg-[#C5A880] mx-auto" aria-hidden="true" />
        </div>

        <MenuList items={popularItems} />

        {/* VIEW FULL MENU → /menu */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={viewport} transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-12 text-center">
          <Link to="/menu"
            className="inline-flex items-center px-8 py-3.5 border border-[#C5A880] text-[#C5A880]
                       text-xs font-jakarta font-bold tracking-[0.18em] uppercase
                       transition-all duration-300 hover:bg-[#C5A880] hover:text-[#121212]
                       focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A880]">
            VIEW FULL MENU
          </Link>
        </motion.div>
      </div>
    </section>
  );
};

export default PopularMenu;
