import React from 'react';
import PageHero from '../components/common/PageHero';
import BookingCTA from '../components/common/BookingCTA';
import MenuList from '../components/common/MenuList';
import { useContent } from '../context/ContentContext';

const FoodServicesPage = () => {
  const { foodItems } = useContent();
  return (
    <>
      <PageHero
        label="FRESH BAKED DAILY"
        heading="Food Services"
        breadcrumb={[{ label: 'Menu', to: '/menu' }, { label: 'Food Services', to: null }]}
      />
      <section className="bg-matte-black py-16 lg:py-24" aria-label="Food Services">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <MenuList items={foodItems} />
        </div>
      </section>
      <BookingCTA />
    </>
  );
};

export default FoodServicesPage;
