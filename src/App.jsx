import React, { Suspense, lazy } from 'react';
import { Routes, Route, Outlet, useLocation } from 'react-router-dom';
import { MotionConfig, motion } from 'framer-motion';
import TopBar from './components/layout/TopBar';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ScrollTools from './components/layout/ScrollTools';
import ScrollToTop from './components/layout/ScrollToTop';
import { ContentProvider } from './context/ContentContext';

// Core Pages
import Home               from './pages/Home';
import AboutPage          from './pages/AboutPage';
import MenuPage           from './pages/MenuPage';
import RestaurantMenuPage from './pages/RestaurantMenuPage';
import CoffeeMenuPage     from './pages/CoffeeMenuPage';
import FoodServicesPage   from './pages/FoodServicesPage';
import BlogPage           from './pages/BlogPage';
import BlogPostPage       from './pages/BlogPostPage';
import ContactPage        from './pages/ContactPage';
import NotFound           from './pages/NotFound';

// Pages Dropdown
import ServicesPage       from './pages/ServicesPage';
import ReservationPage    from './pages/ReservationPage';
import HistoryPage        from './pages/HistoryPage';
import GalleryPage        from './pages/GalleryPage';
import FAQPage            from './pages/FAQPage';

// Shared Layout wrapping fixed headers & footer
const Layout = () => {
  const { pathname } = useLocation();
  return (
  <MotionConfig reducedMotion="user">
  <ContentProvider>
    {/* Fixed top bar */}
    <div className="fixed top-0 left-0 right-0 z-50">
      <TopBar />
    </div>

    <div className="min-h-screen bg-[#121212]">
      <Navbar />

      {/* Each page fades in. Opacity only: a transform here would break fixed overlays. */}
      <motion.main key={pathname} id="main-content" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
        <Outlet />
      </motion.main>

      <Footer />
      <ScrollTools />
    </div>
  </ContentProvider>
  </MotionConfig>
  );
};

// Staff dashboard: loaded only when visited
const AdminPage = lazy(() => import('./pages/admin/AdminPage'));

const App = () => (
  <>
    {/* Instant scroll restoration on route navigation */}
    <ScrollToTop />

    <Routes>
      <Route path="/admin" element={<Suspense fallback={null}><AdminPage /></Suspense>} />

      <Route element={<Layout />}>
      {/* Primary Navigation */}
      <Route path="/"                element={<Home />} />
      <Route path="/about"           element={<AboutPage />} />
      <Route path="/menu"            element={<MenuPage />} />
      <Route path="/menu/restaurant" element={<RestaurantMenuPage />} />
      <Route path="/menu/coffee"     element={<CoffeeMenuPage />} />
      <Route path="/menu/food"       element={<FoodServicesPage />} />
      <Route path="/menu-coffee"     element={<CoffeeMenuPage />} />
      <Route path="/menu-restaurant" element={<RestaurantMenuPage />} />

      {/* Pages Dropdown Routes (matching reference lcoffee.vercel.app) */}
      <Route path="/services"        element={<ServicesPage />} />
      <Route path="/service"         element={<ServicesPage />} />
      <Route path="/reservation"     element={<ReservationPage />} />
      <Route path="/book-table"      element={<ReservationPage />} />
      <Route path="/history"         element={<HistoryPage />} />
      <Route path="/gallery"         element={<GalleryPage />} />
      <Route path="/faq"             element={<FAQPage />} />

      {/* Blog & Contact */}
      <Route path="/blog"            element={<BlogPage />} />
      <Route path="/blog-grid"       element={<BlogPage />} />
      <Route path="/blog/:slug"      element={<BlogPostPage />} />
      <Route path="/contact"         element={<ContactPage />} />
      <Route path="/contacts"        element={<ContactPage />} />

      {/* 404 Catch-All */}
      <Route path="*"                element={<NotFound />} />
      </Route>
    </Routes>
  </>
);

export default App;
