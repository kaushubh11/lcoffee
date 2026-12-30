import React from 'react';

export const inputClass = (error) => `w-full bg-matte-black border px-4 py-3 text-off-white font-jakarta text-sm
  placeholder:text-[#8A8A8A] transition-colors duration-200 focus:border-coffee-gold focus:outline-none
  focus-visible:ring-1 focus-visible:ring-coffee-gold ${error ? 'border-red-400' : 'border-[#3A3A3A]'}`;

// Label + input + error, wired together for screen readers.
// `as` picks the element: 'input' (default), 'select' or 'textarea'.
const Field = ({ id, label, error, hint, optional, as: Tag = 'input', className = '', children, ...props }) => {
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="block font-jakarta font-medium text-off-white text-sm mb-2">
        {label}{optional && <span className="text-muted-text font-normal"> (optional)</span>}
      </label>
      <Tag id={id} aria-invalid={Boolean(error)} aria-describedby={describedBy} className={inputClass(error)} {...props}>
        {children}
      </Tag>
      {hint && !error && <p id={`${id}-hint`} className="text-muted-text text-xs mt-1.5 font-jakarta">{hint}</p>}
      {error && <p id={`${id}-error`} className="text-red-400 text-xs mt-1.5 font-jakarta">{error}</p>}
    </div>
  );
};

export default Field;

// Move focus to the first field that needs fixing, once the errors have rendered.
export const focusFirstError = (form) =>
  requestAnimationFrame(() => form?.querySelector('[aria-invalid="true"], [data-invalid="true"] input')?.focus());
