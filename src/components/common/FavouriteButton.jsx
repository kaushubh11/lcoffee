import React from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { toggleFavourite, useFavourites } from '../../lib/favourites';

const FavouriteButton = ({ name, className }) => {
  const saved = useFavourites().includes(name);
  return (
    <motion.button type="button" whileTap={{ scale: 0.8 }} onClick={() => toggleFavourite(name)}
      aria-pressed={saved} aria-label={`Save ${name}`} className={className}>
      <Heart size={18} aria-hidden="true" className={saved ? 'fill-coffee-gold text-coffee-gold' : ''} />
    </motion.button>
  );
};

export default FavouriteButton;
