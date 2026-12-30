import React, { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import FavouriteButton from './FavouriteButton';
import { imageAt } from '../../lib/images';

const iconButton = `w-11 h-11 flex items-center justify-center border border-[#3A3A3A] text-off-white
  hover:border-coffee-gold hover:text-coffee-gold transition-colors`;

// Close-up of one dish. The native <dialog> traps focus, closes on Escape and
// hands focus back to the card that opened it.
const MenuDialog = ({ items, index, onNavigate, onClose }) => {
  const ref = useRef(null);
  const item = items[index];

  // Layout effect: it must close while still on the page for focus to return to the card
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  const step = (by) => onNavigate((index + by + items.length) % items.length);
  const onKeyDown = (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.stopPropagation();
    step(e.key === 'ArrowRight' ? 1 : -1);
  };

  return (
    <dialog ref={ref} aria-labelledby="dish-name" onCancel={onClose} onKeyDown={onKeyDown}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
      className="dish-dialog m-auto w-[min(56rem,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] p-0 bg-charcoal text-off-white border border-[#3A3A3A]">
      <div className="grid md:grid-cols-2">
        <img key={item.image} src={imageAt(item.image, 800)} alt="" className="w-full h-56 sm:h-72 md:h-full md:min-h-[26rem] object-cover bg-secondary-dark" />
        <div className="flex flex-col p-6 sm:p-9">
          <div className="flex justify-end gap-2 mb-6">
            <FavouriteButton name={item.name} className={iconButton} />
            <button type="button" onClick={onClose} aria-label="Close" className={iconButton}><X size={18} aria-hidden="true" /></button>
          </div>
          <div aria-live="polite">
            <h2 id="dish-name" className="font-playfair font-bold text-3xl sm:text-4xl">{item.name}</h2>
            <p className="font-playfair font-bold text-coffee-gold text-2xl mt-3">
              {item.available === false ? 'Sold out today' : `$${item.price.toFixed(2)}`}
            </p>
            <p className="font-jakarta text-[#C8C8C8] text-base leading-relaxed mt-5 mb-8">{item.composition}</p>
          </div>
          <div className="mt-auto flex flex-wrap items-center gap-2">
            <Link to={`/reservation?item=${encodeURIComponent(item.name)}`}
              className="flex-1 min-w-44 text-center px-6 py-3.5 bg-coffee-gold text-matte-black font-jakarta font-bold text-sm hover:bg-warm-amber transition-colors">
              Book a table
            </Link>
            {items.length > 1 && (
              <>
                <button type="button" onClick={() => step(-1)} aria-label="Previous dish" className={iconButton}><ChevronLeft size={18} aria-hidden="true" /></button>
                <button type="button" onClick={() => step(1)} aria-label="Next dish" className={iconButton}><ChevronRight size={18} aria-hidden="true" /></button>
              </>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
};

export default MenuDialog;
