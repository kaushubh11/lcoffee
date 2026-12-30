import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import PageHero from '../components/common/PageHero';
import BookingCTA from '../components/common/BookingCTA';
import MenuList from '../components/common/MenuList';
import { inputClass } from '../components/common/Field';
import { useContent } from '../context/ContentContext';
import { useFavourites } from '../lib/favourites';
import { viewport } from '../lib/animations';

const TABS = [
  { key: 'coffee',     label: 'Coffee',        source: 'menuItems'       },
  { key: 'restaurant', label: 'Restaurant',    source: 'restaurantItems' },
  { key: 'food',       label: 'Food & Bakery', source: 'foodItems'       },
  { key: 'saved',      label: 'Saved' },
];
const SORTS = {
  menu: () => 0,
  low:  (a, b) => a.price - b.price,
  high: (a, b) => b.price - a.price,
};

const MenuPage = () => {
  const [activeTab, setActiveTab] = useState('coffee');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('menu');
  const content = useContent();
  const favourites = useFavourites();

  const everything = TABS.flatMap((t) => content[t.source] ?? []);
  const saved = everything.filter((i) => favourites.includes(i.name));
  const term = query.trim().toLowerCase();
  const tab = TABS.find((t) => t.key === activeTab);
  const tabItems = tab.source ? content[tab.source] : saved;
  const pool = term ? everything.filter((i) => `${i.name} ${i.composition}`.toLowerCase().includes(term)) : tabItems;
  const items = [...pool].sort(SORTS[sort]);

  let empty;
  if (term) empty = 'No dishes match your search. Try another word.';
  else if (activeTab === 'saved') empty = 'Tap the heart on any dish to save it here.';

  return (
    <>
      <PageHero
        label="OUR MENU"
        heading="Explore Our Full Menu"
        breadcrumb={[{ label: 'Menu', to: null }]}
      />

      <section id="menu" className="bg-[#121212] py-16 lg:py-24" aria-label="Full menu">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 mb-8">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Menu categories">
              {TABS.map((t) => {
                const active = !term && activeTab === t.key;
                return (
                  <button key={t.key} type="button" aria-pressed={active}
                    onClick={() => { setActiveTab(t.key); setQuery(''); }}
                    className={`relative px-4 sm:px-5 py-3 text-sm font-jakarta font-semibold border transition-colors duration-300
                      ${active ? 'text-matte-black border-coffee-gold' : 'border-border-dark text-muted-text hover:border-coffee-gold/50 hover:text-off-white'}`}>
                    {active && <motion.span layoutId="menu-tab" className="absolute inset-0 bg-coffee-gold" transition={{ type: 'spring', stiffness: 400, damping: 34 }} aria-hidden="true" />}
                    <span className="relative">{t.label}{t.key === 'saved' && saved.length > 0 && ` (${saved.length})`}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1 lg:w-60">
                <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-text pointer-events-none" aria-hidden="true" />
                <input type="search" aria-label="Search the whole menu" placeholder="Search the menu" value={query}
                  onChange={(e) => setQuery(e.target.value)} className={`${inputClass()} !pl-11`} />
              </div>
              <select aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)} className={`${inputClass()} sm:!w-auto`}>
                <option value="menu">Menu order</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
              </select>
            </div>
          </div>
          <p role="status" className={term ? 'font-jakarta text-muted-text text-sm mb-5' : 'sr-only'}>
            {items.length} {items.length === 1 ? 'dish' : 'dishes'}{term && ` matching “${query.trim()}”`}
          </p>

          <MenuList key={term ? 'search' : activeTab} items={items} empty={empty} />

          {/* Delivery note */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewport}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-14 p-8 border border-[#2A2A2A] bg-[#181818] text-center"
          >
            <h3 className="font-playfair font-semibold text-[#F5F1E8] text-xl mb-3">Order Your Favourite Coffee</h3>
            <p className="font-jakarta font-light text-[#A5A5A5] text-sm leading-relaxed max-w-lg mx-auto mb-6">
              Our online delivery service is launching soon. In the meantime, visit us in store or call to arrange a takeaway order.
            </p>
            <a href="tel:+97715522334"
              className="inline-flex items-center px-7 py-3 border border-[#C5A880] text-[#C5A880]
                         font-jakarta font-bold text-xs tracking-[0.18em] uppercase
                         transition-all duration-300 hover:bg-[#C5A880] hover:text-[#121212]
                         focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A880]">
              CALL TO ORDER (+977 01-5522334)
            </a>
          </motion.div>
        </div>
      </section>

      <BookingCTA />
    </>
  );
};

export default MenuPage;
