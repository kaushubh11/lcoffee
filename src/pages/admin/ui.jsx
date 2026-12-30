import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

const variants = {
  primary: 'bg-coffee-gold text-matte-black border-coffee-gold hover:bg-warm-amber',
  ghost: 'border-[#3A3A3A] text-off-white hover:border-coffee-gold hover:text-coffee-gold',
  danger: 'border-red-400/50 text-red-300 hover:bg-red-950/40',
};
export const Button = ({ variant = 'ghost', className = '', ...props }) => (
  <button type="button" className={`inline-flex items-center justify-center gap-2 min-h-10 px-4 border font-jakarta font-semibold text-sm transition-colors disabled:opacity-50 ${variants[variant]} ${className}`} {...props} />
);

const tones = {
  pending: 'text-amber-300 border-amber-300/40',
  confirmed: 'text-emerald-300 border-emerald-300/40',
  completed: 'text-sky-300 border-sky-300/40',
  cancelled: 'text-muted-text border-[#3A3A3A]',
};
export const Badge = ({ tone = 'cancelled', children }) => (
  <span className={`inline-block border px-2 py-0.5 font-jakarta font-medium text-xs whitespace-nowrap ${tones[tone]}`}>{children}</span>
);

export const Notice = ({ children, onRetry }) => (
  <div role="alert" className="flex flex-wrap items-center gap-4 border border-red-400/50 bg-red-950/30 text-red-300 text-sm p-4 mb-5">
    <span>{children}</span>{onRetry && <Button onClick={onRetry}>Try again</Button>}
  </div>
);

export const Empty = ({ children }) => (
  <p className="border border-border-dark bg-charcoal text-muted-text text-sm text-center px-6 py-14">{children}</p>
);

export const Header = ({ title, detail, children }) => (
  <header className="flex flex-wrap items-end justify-between gap-4 mb-6">
    <div>
      <h1 className="font-playfair font-bold text-off-white text-2xl sm:text-3xl">{title}</h1>
      {detail && <p className="text-muted-text text-sm mt-1">{detail}</p>}
    </div>
    <div className="flex flex-wrap items-center gap-2">{children}</div>
  </header>
);

export const Pager = ({ page, pages, onPage }) => pages > 1 && (
  <nav className="flex items-center justify-center gap-4 mt-6 text-sm text-muted-text" aria-label="Pages">
    <Button disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</Button>
    Page {page} of {pages}
    <Button disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</Button>
  </nav>
);

// Native <dialog>: focus trapping, Escape and the backdrop come from the browser.
export const Dialog = ({ title, onClose, children }) => {
  const ref = useRef(null);
  useEffect(() => { if (!ref.current.open) ref.current.showModal(); }, []);
  return (
    <dialog ref={ref} aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }}
      className="m-auto w-[min(640px,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] overflow-y-auto bg-charcoal border border-[#3A3A3A] text-off-white backdrop:bg-black/70">
      <div className="sticky top-0 z-10 flex items-center justify-between bg-charcoal border-b border-border-dark px-5 sm:px-7 py-4">
        <h2 className="font-playfair font-bold text-xl">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="w-10 h-10 flex items-center justify-center text-muted-text hover:text-coffee-gold"><X size={20} aria-hidden="true" /></button>
      </div>
      <div className="p-5 sm:p-7">{children}</div>
    </dialog>
  );
};
