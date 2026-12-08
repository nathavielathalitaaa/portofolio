"use client";

import type { Localized } from "@/types/portfolio";

interface BilingualFieldProps {
  label: string;
  value: Localized<string>;
  onChange: (next: Localized<string>) => void;
  multiline?: boolean;
  rows?: number;
  placeholderId?: string;
  placeholderEn?: string;
}

export function BilingualField({
  label,
  value,
  onChange,
  multiline = false,
  rows = 3,
  placeholderId,
  placeholderEn,
}: BilingualFieldProps) {
  const inputClass =
    "w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-sky-500 focus:outline-none";

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
        {label}
      </label>
      <div className="grid gap-3 md:grid-cols-2">
        <div>
          <span className="mb-1 block text-[11px] font-semibold text-sky-400">
            ID
          </span>
          {multiline ? (
            <textarea
              rows={rows}
              value={value.id}
              placeholder={placeholderId}
              onChange={(e) => onChange({ ...value, id: e.target.value })}
              className={inputClass}
            />
          ) : (
            <input
              type="text"
              value={value.id}
              placeholder={placeholderId}
              onChange={(e) => onChange({ ...value, id: e.target.value })}
              className={inputClass}
            />
          )}
        </div>
        <div>
          <span className="mb-1 block text-[11px] font-semibold text-emerald-400">
            EN
          </span>
          {multiline ? (
            <textarea
              rows={rows}
              value={value.en}
              placeholder={placeholderEn}
              onChange={(e) => onChange({ ...value, en: e.target.value })}
              className={inputClass}
            />
          ) : (
            <input
              type="text"
              value={value.en}
              placeholder={placeholderEn}
              onChange={(e) => onChange({ ...value, en: e.target.value })}
              className={inputClass}
            />
          )}
        </div>
      </div>
    </div>
  );
}

interface BilingualArrayFieldProps {
  label: string;
  value: Localized<string[]>;
  onChange: (next: Localized<string[]>) => void;
  rows?: number;
}

export function BilingualArrayField({
  label,
  value,
  onChange,
  rows = 4,
}: BilingualArrayFieldProps) {
  const textareaClass =
    "w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-sky-500 focus:outline-none";

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
        {label} <span className="lowercase text-zinc-500">(1 per line)</span>
      </label>
      <div className="grid gap-3 md:grid-cols-2">
        <div>
          <span className="mb-1 block text-[11px] font-semibold text-sky-400">
            ID
          </span>
          <textarea
            rows={rows}
            value={value.id.join("\n")}
            onChange={(e) =>
              onChange({
                ...value,
                id: e.target.value.split("\n"),
              })
            }
            className={textareaClass}
          />
        </div>
        <div>
          <span className="mb-1 block text-[11px] font-semibold text-emerald-400">
            EN
          </span>
          <textarea
            rows={rows}
            value={value.en.join("\n")}
            onChange={(e) =>
              onChange({
                ...value,
                en: e.target.value.split("\n"),
              })
            }
            className={textareaClass}
          />
        </div>
      </div>
    </div>
  );
}
