import React from 'react';
import PageHero from '../components/common/PageHero';
import BookingCTA from '../components/common/BookingCTA';
import MenuList from '../components/common/MenuList';
import { useContent } from '../context/ContentContext';

const CoffeeMenuPage = () => {
  const { menuItems } = useContent();
  return (
    <>
      <PageHero
        label="HANDCRAFTED DRINKS"
        heading="Coffee Menu"
        breadcrumb={[{ label: 'Menu', to: '/menu' }, { label: 'Coffee', to: null }]}
      />
      <section className="bg-matte-black py-16 lg:py-24" aria-label="Coffee Menu">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <MenuList items={menuItems} />
        </div>
      </section>
      <BookingCTA />
    </>
  );
};

export default CoffeeMenuPage;
