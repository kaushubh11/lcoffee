import { useSyncExternalStore } from 'react';

// Dishes a guest has saved, kept in this browser only. Stored by name because
// the bundled starter menu reuses ids between categories.
const KEY = 'lcoffee:favourites';
const listeners = new Set();

const read = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) ? saved.filter((n) => typeof n === 'string') : [];
  } catch { return []; }
};
let names = read();

const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

export const toggleFavourite = (name) => {
  names = names.includes(name) ? names.filter((n) => n !== name) : [...names, name];
  try { localStorage.setItem(KEY, JSON.stringify(names)); } catch { /* private mode: lasts until reload */ }
  listeners.forEach((fn) => fn());
};

export const useFavourites = () => useSyncExternalStore(subscribe, () => names);
