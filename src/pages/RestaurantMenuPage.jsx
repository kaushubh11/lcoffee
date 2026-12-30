import React from 'react';
import PageHero from '../components/common/PageHero';
import BookingCTA from '../components/common/BookingCTA';
import MenuList from '../components/common/MenuList';
import { useContent } from '../context/ContentContext';

const RestaurantMenuPage = () => {
  const { restaurantItems } = useContent();
  return (
    <>
      <PageHero
        label="DINE WITH US"
        heading="Restaurant Menu"
        breadcrumb={[{ label: 'Menu', to: '/menu' }, { label: 'Restaurant', to: null }]}
      />
      <section className="bg-matte-black py-16 lg:py-24" aria-label="Restaurant Menu">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <MenuList items={restaurantItems} />
        </div>
      </section>
      <BookingCTA />
    </>
  );
};

export default RestaurantMenuPage;
