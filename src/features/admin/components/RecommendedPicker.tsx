'use client';

import { useState } from 'react';
import { ChevronDownIcon, ChevronUpIcon, XIcon } from 'lucide-react';
import { Button } from '@/components/admin-ui/button';
import { Checkbox } from '@/components/admin-ui/checkbox';
import { Input } from '@/components/admin-ui/input';
import { format, useDictionary } from '@/lib/i18n/LocaleProvider';
import { MAX_RECOMMENDED, moveRecommended, toggleRecommended } from '../lib/recommended';

export type RecommendedOption = { id: string; title: string; draft: boolean };

type Props = {
  options: RecommendedOption[];
  value: string[];
  onChange: (next: string[]) => void;
};

export function RecommendedPicker({ options, value, onChange }: Props) {
  const t = useDictionary().admin;
  const copy = t.podcasts;
  const [query, setQuery] = useState('');

  const byId = new Map(options.map((option) => [option.id, option]));
  // an id whose episode was deleted meanwhile is dropped from view, and from the list on the next edit
  const selected = value.filter((id) => byId.has(id));
  const atLimit = selected.length >= MAX_RECOMMENDED;

  const needle = query.trim().toLowerCase();
  const visible = options.filter((option) => option.title.toLowerCase().includes(needle));

  return (
    <div className="grid gap-3">
      {selected.length > 0 && (
        <ol className="grid gap-1.5">
          {selected.map((id, index) => (
            <li
              key={id}
              className="flex items-center gap-2 rounded-xl border border-(--color-border-default) px-3 py-1.5"
            >
              <span className="text-muted-foreground w-5 text-xs tabular-nums">{index + 1}</span>
              <span className="min-w-0 flex-1 truncate text-sm">{byId.get(id)?.title}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={copy.moveUp}
                disabled={index === 0}
                onClick={() => onChange(moveRecommended(selected, index, -1))}
              >
                <ChevronUpIcon />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={copy.moveDown}
                disabled={index === selected.length - 1}
                onClick={() => onChange(moveRecommended(selected, index, 1))}
              >
                <ChevronDownIcon />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={copy.removeSuggestion}
                onClick={() => onChange(toggleRecommended(selected, id))}
              >
                <XIcon />
              </Button>
            </li>
          ))}
        </ol>
      )}

      {options.length === 0 ? (
        <p className="text-muted-foreground text-sm">{copy.recommendedEmpty}</p>
      ) : (
        <>
          <Input
            value={query}
            placeholder={copy.recommendedSearch}
            aria-label={copy.recommendedSearch}
            onChange={(event) => setQuery(event.target.value)}
          />
          <ul className="max-h-48 overflow-y-auto rounded-xl border border-(--color-border-default)">
            {visible.length === 0 && (
              <li className="text-muted-foreground px-3 py-2 text-sm">{copy.recommendedNoMatch}</li>
            )}
            {visible.map((option) => {
              const checked = selected.includes(option.id);
              return (
                <li key={option.id}>
                  <label className="hover:bg-muted flex cursor-pointer items-center gap-3 px-3 py-2 text-sm">
                    <Checkbox
                      checked={checked}
                      disabled={!checked && atLimit}
                      onCheckedChange={() => onChange(toggleRecommended(selected, option.id))}
                    />
                    <span className="min-w-0 flex-1 truncate">{option.title}</span>
                    {option.draft && (
                      <span className="text-muted-foreground text-xs">{t.common.draft}</span>
                    )}
                  </label>
                </li>
              );
            })}
          </ul>
          <p className="text-muted-foreground text-xs">
            {format(copy.recommendedCount, { selected: selected.length, max: MAX_RECOMMENDED })}
          </p>
        </>
      )}
    </div>
  );
}
