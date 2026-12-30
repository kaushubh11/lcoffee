import { createHash } from 'node:crypto';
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

// Vercel can start several servers at once, and each may find the database empty.
// Fixed ids make MongoDB refuse the second copy, and that refusal is ignored.
const insertOnce = async (Model, docs) => {
  const withIds = docs.map((doc, n) => ({
    ...doc, _id: createHash('sha256').update(`${Model.modelName}:${n}`).digest('hex').slice(0, 24),
  }));
  try {
    await Model.insertMany(withIds, { ordered: false, throwOnValidationError: true });
  } catch (err) {
    if (err.code !== 11000) throw err;
  }
};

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
    if (!(await Model.exists({}))) await insertOnce(Model, docs);
  }
  const { upsertedCount } = await Meta.updateOne({ _id: 'seeded' }, { $setOnInsert: { at: new Date() } }, { upsert: true });
  return upsertedCount === 1;
}
