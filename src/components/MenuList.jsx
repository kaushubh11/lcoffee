import React from 'react';
import { motion } from 'framer-motion';
import { staggerContainer } from '../utils/animations';

const itemVariant = {
  hidden:  { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] } },
};

const MenuItem = ({ item }) => {
  const soldOut = item.available === false;
  return (
    <motion.li
      variants={itemVariant}
      className="group flex items-start gap-4 sm:gap-5 py-5 border-b border-border-dark last:border-b-0 hover:border-coffee-gold/30 transition-colors duration-300"
    >
      <div className="shrink-0 w-16 h-16 overflow-hidden bg-secondary-dark">
        <img src={item.image} alt="" width={64} height={64} loading="lazy" decoding="async"
          className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 ${soldOut ? 'grayscale opacity-50' : ''}`} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-3">
          <h3 className={`font-playfair font-semibold text-base sm:text-lg leading-snug transition-colors duration-300 ${soldOut ? 'text-muted-text' : 'text-off-white group-hover:text-coffee-gold'}`}>
            {item.name}
          </h3>
          <span className="flex-1 min-w-4 border-b border-dotted border-[#4A4A4A]" aria-hidden="true" />
          {soldOut
            ? <span className="shrink-0 font-jakarta font-semibold text-muted-text text-xs">Sold out</span>
            : <span className="shrink-0 font-playfair font-bold text-coffee-gold text-base sm:text-lg">${item.price.toFixed(2)}</span>}
        </div>
        <p className="font-jakarta text-muted-text text-sm leading-relaxed mt-1">{item.composition}</p>
      </div>
    </motion.li>
  );
};

// Two-column price list shared by every menu page and the home page.
const MenuList = ({ items }) => {
  if (!items.length) {
    return <p className="text-center font-jakarta text-muted-text text-sm py-10">Nothing here right now. Please check back soon.</p>;
  }
  const half = Math.ceil(items.length / 2);
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-12 xl:gap-x-20">
      {[items.slice(0, half), items.slice(half)].map((column, i) => (
        <motion.ul key={i} variants={staggerContainer(0.07, i * 0.12)} initial="hidden" whileInView="visible"
          viewport={{ once: true, amount: 0.05 }}
          className={i === 0 ? 'max-lg:[&>li:last-child]:border-b' : ''}>
          {column.map((item) => <MenuItem key={item.id} item={item} />)}
        </motion.ul>
      ))}
    </div>
  );
};

export default MenuList;
