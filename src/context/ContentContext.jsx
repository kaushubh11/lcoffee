import React, { createContext, useContext, useEffect, useState } from 'react';
import * as starter from '../data/coffeeData';
import { api } from '../lib/api';

const ContentContext = createContext(null);
const TIMEOUT_MS = 4000;

const fallback = {
  menuItems: starter.menuItems,
  restaurantItems: starter.restaurantItems,
  foodItems: starter.foodItems,
  popularItems: starter.menuItems,
  blogPosts: starter.blogPosts,
  galleryItems: starter.galleryItems,
  fullGalleryItems: starter.fullGalleryItems,
  testimonials: starter.testimonials,
  faqItems: starter.faqItems,
};

const postDate = (iso) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

const fromApi = ({ menu, posts, gallery, testimonials, faqs }) => ({
  menuItems: menu.filter((i) => i.category === 'coffee'),
  restaurantItems: menu.filter((i) => i.category === 'restaurant'),
  foodItems: menu.filter((i) => i.category === 'food'),
  popularItems: menu.filter((i) => i.popular),
  blogPosts: posts.map((p) => ({ ...p, date: postDate(p.publishedAt) })),
  galleryItems: gallery.filter((i) => i.featured),
  fullGalleryItems: gallery,
  testimonials,
  faqItems: faqs,
});

// Loads editable content from MongoDB before the page is drawn, so guests never
// see an old price flash by. If the API is slow or down, the bundled copy is used.
export const ContentProvider = ({ children }) => {
  const [content, setContent] = useState(null);

  useEffect(() => {
    let active = true;
    api('/content', { signal: AbortSignal.timeout(TIMEOUT_MS) })
      .then(fromApi)
      .catch((err) => { console.warn('Showing bundled content:', err.message); return fallback; })
      .then((c) => { if (active) setContent(c); });
    return () => { active = false; };
  }, []);

  if (!content) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-matte-black" role="status">
        <span className="font-playfair text-2xl font-bold text-off-white motion-safe:animate-pulse">
          L'<span className="text-coffee-gold">Coffee</span>
        </span>
        <span className="sr-only">Loading</span>
      </div>
    );
  }
  return <ContentContext.Provider value={content}>{children}</ContentContext.Provider>;
};

export const useContent = () => useContext(ContentContext);
