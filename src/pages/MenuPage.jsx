import React, { useState } from 'react';
import { motion } from 'framer-motion';
import PageHero from '../components/PageHero';
import BookingCTA from '../components/BookingCTA';
import MenuList from '../components/MenuList';
import { useContent } from '../context/ContentContext';
import { viewport } from '../utils/animations';

const TABS = [
  { key: 'coffee',     label: 'Coffee',        source: 'menuItems'       },
  { key: 'restaurant', label: 'Restaurant',    source: 'restaurantItems' },
  { key: 'food',       label: 'Food & Bakery', source: 'foodItems'       },
];

const MenuPage = () => {
  const [activeTab, setActiveTab] = useState('coffee');
  const content = useContent();
  const items = content[TABS.find(t => t.key === activeTab).source];

  return (
    <>
      <PageHero
        label="OUR MENU"
        heading="Explore Our Full Menu"
        breadcrumb={[{ label: 'Menu', to: null }]}
      />

      <section id="menu" className="bg-[#121212] py-16 lg:py-24" aria-label="Full menu">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Category tabs */}
          <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-10" role="tablist" aria-label="Menu categories">
            {TABS.map(t => (
              <button
                key={t.key}
                type="button"
                role="tab"
                id={`menu-tab-${t.key}`}
                aria-controls="menu-panel"
                aria-selected={activeTab === t.key}
                onClick={() => setActiveTab(t.key)}
                className={`px-5 py-3 text-xs font-jakarta font-bold tracking-[0.15em] uppercase
                  border transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A880]
                  ${activeTab === t.key
                    ? 'bg-[#C5A880] text-[#121212] border-[#C5A880]'
                    : 'border-[#2A2A2A] text-[#A5A5A5] hover:border-[#C5A880]/50 hover:text-[#F5F1E8]'
                  }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Two-column menu grid */}
          <div role="tabpanel" id="menu-panel" aria-labelledby={`menu-tab-${activeTab}`}>
            <MenuList key={activeTab} items={items} />
          </div>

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
                         font-jakarta font-bold text-[10px] tracking-[0.18em] uppercase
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
