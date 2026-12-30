import React, { useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { api } from '../../lib/api';
import Field, { focusFirstError } from '../../components/common/Field';
import { cafeNow } from '../../../shared/booking';
import { Badge, Button, Dialog, Empty, Header, Notice } from './ui';
import { useLoad } from './useLoad';

const CATEGORY = { coffee: 'Coffee', restaurant: 'Restaurant', food: 'Food & Bakery' };
const imageField = { name: 'image', label: 'Image URL', type: 'url', wide: true };
const orderField = { name: 'order', label: 'Position', type: 'number', hint: 'Lower numbers come first.', initial: 0 };

// Describes each collection: its form fields and how a row is summarised.
const COLLECTIONS = {
  menu: {
    title: 'Menu', one: 'menu item',
    fields: [
      { name: 'name', label: 'Name' },
      { name: 'category', label: 'Category', options: Object.entries(CATEGORY), initial: 'coffee' },
      { name: 'composition', label: 'Description', wide: true },
      { name: 'price', label: 'Price ($)', type: 'number', step: '0.01', min: 0 },
      orderField, imageField,
      { name: 'available', label: 'Available', type: 'checkbox', hint: 'Untick to show “Sold out”.', initial: true },
      { name: 'popular', label: 'Show on home page', type: 'checkbox', initial: false },
    ],
    row: (i) => ({ title: i.name, detail: `${CATEGORY[i.category]} · $${i.price.toFixed(2)}`, badges: [!i.available && 'Sold out', i.popular && 'Home page'] }),
  },
  posts: {
    title: 'Blog', one: 'article',
    fields: [
      { name: 'title', label: 'Title', wide: true },
      { name: 'slug', label: 'Link name', hint: 'The last part of the web address: my-article' },
      { name: 'category', label: 'Category' },
      { name: 'publishedAt', label: 'Publish date', type: 'date', initial: () => cafeNow().date },
      imageField,
      { name: 'excerpt', label: 'Summary', rows: 2, wide: true },
      { name: 'content', label: 'Article', rows: 12, wide: true, paragraphs: true, hint: 'Leave a blank line between paragraphs.' },
      { name: 'published', label: 'Published', type: 'checkbox', hint: 'Untick to keep as a draft.', initial: true },
    ],
    row: (i) => ({ title: i.title, detail: `${i.category} · ${i.publishedAt.slice(0, 10)}`, badges: [!i.published && 'Draft'] }),
  },
  gallery: {
    title: 'Gallery', one: 'photo',
    fields: [
      { name: 'title', label: 'Title' },
      { name: 'category', label: 'Category', hint: 'Becomes a filter on the gallery page.' },
      imageField,
      { name: 'span', label: 'Height', options: [['1', 'Standard'], ['2', 'Tall']], initial: '1' },
      orderField,
      { name: 'featured', label: 'Show on home page', type: 'checkbox', initial: false },
    ],
    row: (i) => ({ title: i.title, detail: i.category, badges: [i.featured && 'Home page'] }),
  },
  testimonials: {
    title: 'Reviews', one: 'review',
    fields: [
      { name: 'name', label: 'Guest name' }, { name: 'role', label: 'Role' }, { name: 'location', label: 'Location' }, orderField,
      { name: 'review', label: 'Review', rows: 4, wide: true },
      { ...imageField, name: 'avatar', label: 'Portrait URL' },
    ],
    row: (i) => ({ title: i.name, detail: i.review, image: i.avatar }),
  },
  faqs: {
    title: 'FAQ', one: 'question',
    fields: [
      { name: 'question', label: 'Question', wide: true },
      { name: 'answer', label: 'Answer', rows: 5, wide: true },
      { name: 'category', label: 'Category' }, orderField,
    ],
    row: (i) => ({ title: i.question, detail: i.category }),
  },
};

// Form inputs hold strings, so convert on the way in and out.
const toForm = (fields, item) => Object.fromEntries(fields.map((f) => {
  if (!item) return [f.name, (typeof f.initial === 'function' ? f.initial() : f.initial) ?? ''];
  const v = item[f.name];
  if (f.paragraphs) return [f.name, v.join('\n\n')];
  if (f.type === 'date') return [f.name, v.slice(0, 10)];
  return [f.name, f.type === 'checkbox' ? v : String(v ?? '')];
}));
const toBody = (fields, form) => Object.fromEntries(fields.map((f) => [
  f.name, f.paragraphs ? form[f.name].split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean) : form[f.name],
]));

const Editor = ({ collection, config, item, onClose, onSaved, onUnauthorized }) => {
  const [form, setForm] = useState(() => toForm(config.fields, item));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const formRef = useRef(null);
  const path = `/admin/content/${collection}${item ? `/${item.id}` : ''}`;

  const send = async (options) => {
    setBusy(true);
    setFormError('');
    try {
      await api(path, options);
      onSaved();
    } catch (err) {
      setBusy(false);
      if (err.status === 401) onUnauthorized();
      else if (err.errors) {
        setErrors(err.errors);
        focusFirstError(formRef.current);
      } else setFormError(err.message);
    }
  };
  const submit = (e) => {
    e.preventDefault();
    setErrors({});
    send({ method: item ? 'PUT' : 'POST', body: toBody(config.fields, form) });
  };
  const change = (f) => (e) => {
    const value = f.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [f.name]: value }));
    setErrors((prev) => ({ ...prev, [f.name]: undefined }));
  };

  return (
    <Dialog title={`${item ? 'Edit' : 'Add'} ${config.one}`} onClose={onClose}>
      <form ref={formRef} onSubmit={submit} noValidate>
        <div className="grid sm:grid-cols-2 gap-5">
          {config.fields.map((f) => {
            const id = `edit-${f.name}`;
            if (f.type === 'checkbox') {
              return (
                <label key={f.name} className="flex items-start gap-3 cursor-pointer">
                  <input type="checkbox" checked={form[f.name]} onChange={change(f)} className="mt-0.5 w-5 h-5 accent-coffee-gold" />
                  <span className="text-sm font-medium">{f.label}{f.hint && <span className="block text-muted-text text-xs font-normal mt-1">{f.hint}</span>}</span>
                </label>
              );
            }
            return (
              <Field key={f.name} id={id} name={f.name} label={f.label} hint={f.hint} error={errors[f.name]} value={form[f.name]} onChange={change(f)}
                className={f.wide ? 'sm:col-span-2' : ''}
                {...(f.options ? { as: 'select' } : f.rows ? { as: 'textarea', rows: f.rows } : { type: f.type ?? 'text', step: f.step, min: f.min })}>
                {f.options?.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </Field>
            );
          })}
        </div>
        {formError && <div className="mt-5"><Notice>{formError}</Notice></div>}
        <div className="flex flex-wrap items-center gap-2 mt-7">
          {item && !confirming && <Button variant="danger" disabled={busy} onClick={() => setConfirming(true)}>Delete</Button>}
          {confirming && (
            <>
              <span className="text-sm text-red-300">Delete permanently?</span>
              <Button variant="danger" disabled={busy} onClick={() => send({ method: 'DELETE' })}>Yes, delete</Button>
              <Button disabled={busy} onClick={() => setConfirming(false)}>No</Button>
            </>
          )}
          <Button type="submit" variant="primary" disabled={busy} className="ml-auto">{busy ? 'Saving…' : 'Save'}</Button>
        </div>
      </form>
    </Dialog>
  );
};

const Content = ({ collection, onUnauthorized }) => {
  const config = COLLECTIONS[collection];
  const [editing, setEditing] = useState(null); // null | 'new' | item
  const { data, error, loading, reload } = useLoad(`/admin/content/${collection}`, onUnauthorized);

  return (
    <>
      <Header title={config.title} detail={data && `${data.items.length} on file`}>
        <Button variant="primary" onClick={() => setEditing('new')}><Plus size={16} aria-hidden="true" />Add {config.one}</Button>
      </Header>
      {error && <Notice onRetry={reload}>{error}</Notice>}
      {loading && <p role="status" className="text-muted-text text-sm">Loading…</p>}
      {data && !data.items.length && <Empty>Nothing here yet. Use “Add {config.one}” to create the first one.</Empty>}
      {data?.items.length > 0 && (
        <ul className="border border-border-dark divide-y divide-border-dark bg-charcoal">
          {data.items.map((item) => {
            const row = config.row(item);
            const image = row.image ?? item.image;
            return (
              <li key={item.id} className="flex items-center gap-4 p-3 sm:p-4">
                {image && <img src={image} alt="" width={48} height={48} loading="lazy" className="w-12 h-12 object-cover shrink-0 bg-secondary-dark" />}
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-off-white text-sm sm:text-base">{row.title}</p>
                  <p className="text-muted-text text-sm truncate">{row.detail}</p>
                </div>
                <div className="hidden sm:flex gap-2">{row.badges?.filter(Boolean).map((b) => <Badge key={b}>{b}</Badge>)}</div>
                <Button onClick={() => setEditing(item)} aria-label={`Edit ${row.title}`}>Edit</Button>
              </li>
            );
          })}
        </ul>
      )}
      {editing && (
        <Editor collection={collection} config={config} item={editing === 'new' ? null : editing} onUnauthorized={onUnauthorized}
          onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />
      )}
    </>
  );
};

export default Content;
