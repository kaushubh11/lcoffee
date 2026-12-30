import React from 'react';
import Hero from '../components/home/Hero';
import QuickBook from '../components/home/QuickBook';
import About from '../components/home/About';
import Services from '../components/home/Services';
import PopularMenu from '../components/home/PopularMenu';
import FeatureHighlight from '../components/home/FeatureHighlight';
import Gallery from '../components/home/Gallery';
import Testimonials from '../components/home/Testimonials';
import Stats from '../components/common/Stats';
import Blog from '../components/home/Blog';
import BookingCTA from '../components/common/BookingCTA';

// The home page assembles all section components in order.
// No PageHero here — the Hero carousel IS the page banner.
const Home = () => (
  <>
    <Hero />
    <QuickBook />
    <About />
    <Services />
    <PopularMenu />
    <FeatureHighlight />
    <Gallery />
    <Testimonials />
    <Stats />
    <Blog />
    <BookingCTA />
  </>
);

export default Home;
