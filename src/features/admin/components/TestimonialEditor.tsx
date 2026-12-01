'use client';

import { useState, type FormEvent } from 'react';
import { Button } from '@/components/admin-ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/admin-ui/dialog';
import { Input } from '@/components/admin-ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/admin-ui/select';
import { Textarea } from '@/components/admin-ui/textarea';
import type { AdminTestimonial } from '@/types/admin';
import { format, useDictionary } from '@/lib/i18n/LocaleProvider';
import { isValidTestimonialLink } from '@/lib/testimonialLink';
import { ConfirmDialog } from './ConfirmDialog';
import { FormField } from './FormField';
import { ImageUpload } from './ImageUpload';

type Props = {
  initial: AdminTestimonial | null;
  onSave: (item: AdminTestimonial) => void;
  onClose: () => void;
};

// Same limits as the backend
const MAX_NAME = 120;
const MAX_ROLE = 160;
const MAX_QUOTE = 2000;

const blank = (): AdminTestimonial => ({
  id: '',
  name: '',
  role: '',
  quote: '',
  image: '',
  link: '',
  status: 'published',
});

export function TestimonialEditor({ initial, onSave, onClose }: Props) {
  const t = useDictionary().admin;
  const { common } = t;
  const copy = t.testimonials;
  const [base] = useState(() => (initial ? { ...initial } : blank()));
  const [draft, setDraft] = useState<AdminTestimonial>(base);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const dirty = JSON.stringify(draft) !== JSON.stringify(base);
  const set = <K extends keyof AdminTestimonial>(key: K, value: AdminTestimonial[K]) =>
    setDraft((prev) => ({ ...prev, [key]: value }));
  const requestClose = () => (dirty ? setConfirmDiscard(true) : onClose());

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const name = draft.name.trim();
    const quote = draft.quote.trim();
    const link = (draft.link ?? '').trim();

    const next: Record<string, string> = {};
    if (!name) next.name = format(common.errRequired, { field: copy.name });
    if (!quote) next.quote = format(common.errRequired, { field: copy.quote });
    if (link && !isValidTestimonialLink(link)) next.link = copy.linkInvalid;
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    onSave({ ...draft, name, role: draft.role.trim(), quote, link });
  };

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && requestClose()}>
        <DialogContent
          className="max-h-[90vh] overflow-y-auto sm:max-w-2xl"
          aria-describedby={undefined}
        >
          <DialogHeader>
            <DialogTitle>{initial ? copy.editTitle : copy.new}</DialogTitle>
          </DialogHeader>
          <form className="grid gap-4" onSubmit={submit} noValidate>
            <FormField label={copy.photo} hint={copy.photoHint}>
              <ImageUpload value={draft.image ?? ''} onChange={(url) => set('image', url)} />
            </FormField>
            <FormField label={copy.name} htmlFor="t-name" error={errors.name}>
              <Input
                id="t-name"
                maxLength={MAX_NAME}
                value={draft.name}
                onChange={(e) => set('name', e.target.value)}
              />
            </FormField>
            <FormField label={copy.role} htmlFor="t-role">
              <Input
                id="t-role"
                maxLength={MAX_ROLE}
                value={draft.role}
                onChange={(e) => set('role', e.target.value)}
              />
            </FormField>
            <FormField
              label={copy.quote}
              htmlFor="t-quote"
              hint={copy.quoteHint}
              error={errors.quote}
            >
              <Textarea
                id="t-quote"
                rows={6}
                maxLength={MAX_QUOTE}
                value={draft.quote}
                onChange={(e) => set('quote', e.target.value)}
              />
            </FormField>
            <FormField label={copy.link} htmlFor="t-link" hint={copy.linkHint} error={errors.link}>
              <Input
                id="t-link"
                dir="ltr"
                inputMode="url"
                placeholder="https://"
                value={draft.link ?? ''}
                onChange={(e) => set('link', e.target.value)}
              />
            </FormField>
            <FormField label={common.status} htmlFor="t-status">
              <Select
                value={draft.status}
                onValueChange={(value) => set('status', value as AdminTestimonial['status'])}
              >
                <SelectTrigger id="t-status" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">{common.draft}</SelectItem>
                  <SelectItem value="published">{common.published}</SelectItem>
                </SelectContent>
              </Select>
            </FormField>
            {dirty && <p className="text-muted-foreground text-sm">{common.unsaved}</p>}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={requestClose}>
                {common.cancel}
              </Button>
              <Button type="submit">{common.save}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={confirmDiscard}
        title={common.discardTitle}
        description={common.discardText}
        confirmLabel={common.discard}
        onConfirm={onClose}
        onCancel={() => setConfirmDiscard(false)}
      />
    </>
  );
}
