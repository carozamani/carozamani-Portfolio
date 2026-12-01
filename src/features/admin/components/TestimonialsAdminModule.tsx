'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import type { AdminTestimonial } from '@/types/admin';
import { format, useDictionary } from '@/lib/i18n/LocaleProvider';
import { testimonialStore, useTestimonials } from '../lib/testimonialStore';
import { reportFailure } from '../lib/reportFailure';
import { useSelection } from '../hooks/useSelection';
import { useTableState } from '../hooks/useTableState';
import { CollectionState } from './CollectionState';
import { ConfirmDialog } from './ConfirmDialog';
import { ContentList } from './ContentList';
import { TestimonialEditor } from './TestimonialEditor';

const searchKeys: (keyof AdminTestimonial)[] = ['name', 'role', 'quote'];

export function TestimonialsAdminModule() {
  const t = useDictionary().admin;
  const copy = t.testimonials;
  const { items, status } = useTestimonials();
  const [editing, setEditing] = useState<AdminTestimonial | 'new' | null>(null);
  const [pendingDelete, setPendingDelete] = useState<string[] | null>(null);
  const table = useTableState(items, { searchKeys });
  const selection = useSelection();

  const onFailure = reportFailure(t.common.requestFailed);

  const save = (item: AdminTestimonial) => {
    const original = editing !== 'new' ? editing?.id : undefined;
    testimonialStore
      .upsert(item, original)
      .then(() => {
        toast.success(original ? t.common.saved : t.common.created);
        setEditing(null);
      })
      .catch(onFailure);
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    const ids = pendingDelete;
    setPendingDelete(null);
    testimonialStore
      .remove(ids)
      .then(() => toast.success(format(t.common.deletedCount, { count: ids.length })))
      .catch(onFailure)
      .finally(selection.clear);
  };

  return (
    <CollectionState status={status} onRetry={testimonialStore.retry}>
      <ContentList
        heading={copy.title}
        note={copy.siteNote}
        newLabel={copy.new}
        onNew={() => setEditing('new')}
        searchLabel={copy.search}
        emptyTitle={table.query ? t.common.noMatches : copy.empty}
        emptyHint={table.query ? t.common.tryAnother : copy.emptyHint}
        query={table.query}
        onQuery={table.setQuery}
        sorts={[]}
        rows={table.pageItems.map((item) => ({
          id: item.id,
          title: item.name,
          meta: item.role,
          status: item.status,
        }))}
        selected={selection.selected}
        onToggleSelect={selection.toggle}
        onSelectAll={selection.setAll}
        onDeleteSelected={() => setPendingDelete([...selection.selected])}
        onEdit={(id) => setEditing(items.find((item) => item.id === id) ?? null)}
        onDelete={(id) => setPendingDelete([id])}
        onToggleStatus={(id) => testimonialStore.toggleStatus(id).catch(onFailure)}
        onReorder={
          table.query === ''
            ? (fromId, toId) => testimonialStore.reorder(fromId, toId).catch(onFailure)
            : undefined
        }
        page={table.page}
        pageCount={table.pageCount}
        total={table.total}
        onPage={table.setPage}
      />
      {editing && (
        <TestimonialEditor
          key={editing === 'new' ? 'new' : editing.id}
          initial={editing === 'new' ? null : editing}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}
      <ConfirmDialog
        open={pendingDelete !== null}
        title={copy.deleteTitle}
        description={format(copy.deleteText, { count: pendingDelete?.length ?? 0 })}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </CollectionState>
  );
}
