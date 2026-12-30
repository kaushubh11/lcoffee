import React, { useState } from 'react';
import { motion } from 'framer-motion';
import FavouriteButton from './FavouriteButton';
import MenuDialog from './MenuDialog';
import { imageAt } from '../../lib/images';

const MenuCard = ({ item, index, onOpen }) => {
  const soldOut = item.available === false;
  return (
    <motion.li layout="position"
      initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.45, delay: (index % 4) * 0.06 }}
      className="group relative">
      <button type="button" onClick={onOpen} aria-haspopup="dialog"
        className="w-full h-full flex sm:flex-col text-left bg-charcoal border border-border-dark cursor-pointer
          transition-[border-color,transform] duration-300 hover:border-coffee-gold/60 sm:hover:-translate-y-1">
        <span className="block shrink-0 w-28 sm:w-full sm:aspect-[4/3] overflow-hidden bg-secondary-dark">
          <img src={imageAt(item.image, 480)} alt="" loading="lazy" decoding="async"
            className={`w-full h-full min-h-28 object-cover transition-transform duration-700 group-hover:scale-105 ${soldOut ? 'grayscale opacity-50' : ''}`} />
        </span>
        <span className="flex-1 min-w-0 flex flex-col p-4 sm:p-5">
          <span className="font-playfair font-semibold text-off-white text-lg leading-snug pr-10 sm:pr-0 group-hover:text-coffee-gold transition-colors">{item.name}</span>
          <span className="font-jakarta text-muted-text text-sm leading-relaxed mt-1 mb-3 max-sm:pr-8">{item.composition}</span>
          <span className={`mt-auto font-playfair font-bold text-lg ${soldOut ? 'text-muted-text' : 'text-coffee-gold'}`}>
            {soldOut ? 'Sold out' : `$${item.price.toFixed(2)}`}
          </span>
        </span>
      </button>
      <FavouriteButton name={item.name}
        className="absolute top-2 right-2 w-11 h-11 flex items-center justify-center sm:bg-matte-black/75 text-off-white hover:text-coffee-gold transition-colors" />
    </motion.li>
  );
};

// Photo cards shared by every menu page and the home page. Selecting one opens a close-up.
const MenuList = ({ items, empty = 'Nothing here right now. Please check back soon.' }) => {
  const [openName, setOpenName] = useState(null);
  const openIndex = items.findIndex((i) => i.name === openName);

  if (!items.length) return <p className="text-center font-jakarta text-muted-text text-sm py-10">{empty}</p>;
  return (
    <>
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
        {items.map((item, i) => <MenuCard key={item.name} item={item} index={i} onOpen={() => setOpenName(item.name)} />)}
      </ul>
      {openIndex >= 0 && (
        <MenuDialog items={items} index={openIndex} onNavigate={(i) => setOpenName(items[i].name)} onClose={() => setOpenName(null)} />
      )}
    </>
  );
};

export default MenuList;
