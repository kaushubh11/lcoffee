import mongoose from 'mongoose';

const { Schema, model } = mongoose;

// API responses expose `id` instead of Mongo's `_id`.
const options = {
  timestamps: true,
  toJSON: {
    transform: (_doc, ret) => {
      ret.id = String(ret._id);
      delete ret._id;
      delete ret.__v;
      return ret;
    },
  },
};

const text = (label, max = 200) => ({
  type: String, trim: true, required: [true, `${label} is required.`],
  maxlength: [max, `${label} must be ${max} characters or fewer.`],
});
const image = {
  ...text('Image URL', 1000),
  match: [/^(https:\/\/|\/)\S+$/, 'Image must be an https:// link or a /path on this site.'],
};
const order = { type: Number, default: 0 };

export const MENU_CATEGORIES = ['coffee', 'restaurant', 'food'];

const menuItem = new Schema({
  name: text('Name', 80),
  category: { type: String, required: [true, 'Category is required.'], enum: { values: MENU_CATEGORIES, message: 'Unknown category.' } },
  composition: text('Description', 200),
  price: { type: Number, required: [true, 'Price is required.'], min: [0, 'Price cannot be negative.'] },
  image,
  available: { type: Boolean, default: true },
  popular: { type: Boolean, default: false },
  order,
}, options);
menuItem.index({ category: 1, order: 1 });

const post = new Schema({
  title: text('Title', 160),
  slug: { ...text('Slug', 120), lowercase: true, unique: true, match: [/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Slug may only use letters, numbers and hyphens.'] },
  category: text('Category', 40),
  excerpt: text('Excerpt', 400),
  image,
  content: {
    type: [String],
    validate: [(v) => v.length > 0, 'Article text is required.'],
  },
  comments: { type: Number, default: 0, min: 0 },
  publishedAt: { type: Date, required: [true, 'Publish date is required.'] },
  published: { type: Boolean, default: true },
}, options);
post.index({ published: 1, publishedAt: -1 });

const galleryItem = new Schema({
  title: text('Title', 120),
  category: text('Category', 40),
  image,
  span: { type: Number, default: 1, enum: { values: [1, 2], message: 'Height must be 1 or 2.' } },
  featured: { type: Boolean, default: false },
  order,
}, options);

const testimonial = new Schema({
  name: text('Name', 80),
  role: text('Role', 80),
  location: text('Location', 80),
  review: text('Review', 600),
  avatar: image,
  order,
}, options);

const faq = new Schema({
  question: text('Question', 300),
  answer: text('Answer', 2000),
  category: text('Category', 60),
  order,
}, options);

export const RESERVATION_STATUSES = ['pending', 'confirmed', 'completed', 'cancelled'];

const email = {
  ...text('Email', 200), lowercase: true,
  match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email address.'],
};

const reservation = new Schema({
  reference: { type: String, required: true, unique: true },
  name: text('Name', 100),
  email,
  phone: { ...text('Phone number', 30), match: [/^\+?[\d\s()-]{7,}$/, 'Please enter a valid phone number.'] },
  guests: { type: Number, required: true },
  date: { type: String, required: true }, // café-local YYYY-MM-DD
  time: { type: String, required: true }, // café-local HH:mm
  message: { type: String, trim: true, default: '', maxlength: [1000, 'Please keep requests under 1000 characters.'] },
  status: { type: String, enum: RESERVATION_STATUSES, default: 'pending' },
}, options);
reservation.index({ date: 1, time: 1 });
reservation.index({ status: 1, date: 1 });

// One counter per slot (_id is 'YYYY-MM-DD|HH:mm'), so seats can be claimed atomically.
const slot = new Schema({ _id: String, seats: { type: Number, default: 0 } }, { versionKey: false });

const message = new Schema({
  name: text('Name', 100),
  email,
  subject: text('Subject', 200),
  message: text('Message', 5000),
  read: { type: Boolean, default: false },
}, options);
message.index({ createdAt: -1 });

const meta = new Schema({ _id: String, at: Date }, { versionKey: false });

export const MenuItem = model('MenuItem', menuItem);
export const Post = model('Post', post);
export const GalleryItem = model('GalleryItem', galleryItem);
export const Testimonial = model('Testimonial', testimonial);
export const Faq = model('Faq', faq);
export const Reservation = model('Reservation', reservation);
export const Slot = model('Slot', slot);
export const Message = model('Message', message);
export const Meta = model('Meta', meta);
