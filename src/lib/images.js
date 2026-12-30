// Menu photos are stored as small thumbnails. Unsplash can serve the same photo
// at any width; other image links are returned untouched.
export const imageAt = (url, width) =>
  (url.startsWith('https://images.unsplash.com/') ? url.replace(/([?&])w=\d+/, `$1w=${width}`) : url);
