import {
  menuItems, restaurantItems, foodItems, blogPosts, galleryItems, fullGalleryItems, testimonials, faqItems,
} from '../src/data/coffeeData.js';
import { MenuItem, Post, GalleryItem, Testimonial, Faq, Meta } from './models.js';

const strip = ({ id: _id, ...rest }, order) => ({ ...rest, order });

const menu = [
  ...menuItems.map((i, n) => ({ ...strip(i, n), category: 'coffee', popular: true })),
  ...restaurantItems.map((i, n) => ({ ...strip(i, n), category: 'restaurant' })),
  ...foodItems.map((i, n) => ({ ...strip(i, n), category: 'food' })),
];
const featured = new Set(galleryItems.map((i) => i.title));

// Copies the starter content into MongoDB the first time a database is used.
// Collections that already hold data are left alone, and a marker stops
// content you later delete from coming back.
export async function seedOnce() {
  if (await Meta.exists({ _id: 'seeded' })) return false;
  const sets = [
    [MenuItem, menu],
    [Post, blogPosts.map(({ id: _id, date, ...p }) => ({ ...p, publishedAt: new Date(`${date} UTC`) }))],
    [GalleryItem, fullGalleryItems.map((i, n) => ({ ...strip(i, n), featured: featured.has(i.title) }))],
    [Testimonial, testimonials.map(strip)],
    [Faq, faqItems.map(strip)],
  ];
  for (const [Model, docs] of sets) {
    if (!(await Model.exists({}))) await Model.insertMany(docs);
  }
  await Meta.create({ _id: 'seeded', at: new Date() });
  return true;
}
