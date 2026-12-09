"use client";

import type { Localized } from "@/types/portfolio";

interface BilingualFieldProps {
  label: string;
  value: Localized<string>;
  onChange: (next: Localized<string>) => void;
  multiline?: boolean;
  rows?: number;
  placeholder?: string;
  placeholderId?: string;
  helperText?: string;
}

const inputClass =
  "w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-sky-500 focus:outline-none";

export function BilingualField({
  label,
  value,
  onChange,
  multiline = false,
  rows = 3,
  placeholder,
  placeholderId,
  helperText,
}: BilingualFieldProps) {
  const effectivePlaceholder = placeholder ?? placeholderId;

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
        {label}
      </label>
      {multiline ? (
        <textarea
          rows={rows}
          value={value.id}
          placeholder={effectivePlaceholder}
          onChange={(e) => onChange({ ...value, id: e.target.value })}
          className={inputClass}
        />
      ) : (
        <input
          type="text"
          value={value.id}
          placeholder={effectivePlaceholder}
          onChange={(e) => onChange({ ...value, id: e.target.value })}
          className={inputClass}
        />
      )}
      {helperText && (
        <p className="text-[11px] text-zinc-500">{helperText}</p>
      )}
    </div>
  );
}

interface BilingualArrayFieldProps {
  label: string;
  value: Localized<string[]>;
  onChange: (next: Localized<string[]>) => void;
  rows?: number;
  placeholder?: string;
}

export function BilingualArrayField({
  label,
  value,
  onChange,
  rows = 4,
  placeholder,
}: BilingualArrayFieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
        {label}{" "}
        <span className="lowercase text-zinc-500">(1 poin per baris)</span>
      </label>
      <textarea
        rows={rows}
        value={value.id.join("\n")}
        placeholder={placeholder}
        onChange={(e) =>
          onChange({
            ...value,
            id: e.target.value.split("\n"),
          })
        }
        className={inputClass}
      />
    </div>
  );
}
