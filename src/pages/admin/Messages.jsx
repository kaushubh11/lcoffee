import React, { useState } from 'react';
import { api } from '../../lib/api';
import { Badge, Button, Dialog, Empty, Header, Notice, Pager } from './ui';
import { useLoad } from './useLoad';

const Messages = ({ onUnauthorized, onChange }) => {
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState(null);
  const [actionError, setActionError] = useState('');
  const { data, error, loading, reload } = useLoad(`/admin/messages?page=${page}`, onUnauthorized);

  const act = async (id, options) => {
    setActionError('');
    try {
      await api(`/admin/messages/${id}`, options);
      onChange();
    } catch (err) {
      if (err.status === 401) onUnauthorized();
      else setActionError(err.message);
    }
    setDeleting(null);
    reload();
  };

  return (
    <>
      <Header title="Messages" detail={data && `${data.total} received`} />
      {error && <Notice onRetry={reload}>{error}</Notice>}
      {actionError && <Notice>{actionError}</Notice>}
      {loading && <p role="status" className="text-muted-text text-sm">Loading…</p>}
      {data && !data.items.length && <Empty>No messages yet. Anything sent from the contact page appears here.</Empty>}
      <ul className="space-y-3">
        {data?.items.map((m) => (
          <li key={m.id} className={`bg-charcoal border p-4 sm:p-5 ${m.read ? 'border-border-dark' : 'border-coffee-gold/50'}`}>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h2 className="font-jakarta font-semibold text-off-white text-base break-words min-w-0">{m.subject}</h2>
              {!m.read && <Badge tone="pending">New</Badge>}
            </div>
            <p className="text-muted-text text-sm mt-1 break-words">
              {m.name}, {m.email} · {new Date(m.createdAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}
            </p>
            <p className="text-off-white/85 text-sm leading-relaxed whitespace-pre-line break-words mt-3 max-w-prose">{m.message}</p>
            <div className="flex flex-wrap gap-2 mt-4">
              <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`}
                className="inline-flex items-center min-h-10 px-4 bg-coffee-gold text-matte-black font-semibold text-sm hover:bg-warm-amber">Reply by email</a>
              <Button onClick={() => act(m.id, { method: 'PATCH', body: { read: !m.read } })}>{m.read ? 'Mark unread' : 'Mark read'}</Button>
              <Button variant="danger" onClick={() => setDeleting(m)}>Delete</Button>
            </div>
          </li>
        ))}
      </ul>
      {data && <Pager page={data.page} pages={data.pages} onPage={setPage} />}
      {deleting && (
        <Dialog title="Delete message?" onClose={() => setDeleting(null)}>
          <p className="text-muted-text text-sm mb-6">“{deleting.subject}” from {deleting.name} will be permanently removed.</p>
          <div className="flex justify-end gap-2">
            <Button onClick={() => setDeleting(null)}>Keep it</Button>
            <Button variant="danger" onClick={() => act(deleting.id, { method: 'DELETE' })}>Delete message</Button>
          </div>
        </Dialog>
      )}
    </>
  );
};

export default Messages;
