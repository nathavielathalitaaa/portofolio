"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { normalizeLocale } from "@/lib/i18n-utils";
import type { Locale } from "@/types/portfolio";

export function LanguageSwitcher({ className }: { className?: string }) {
  const router = useRouter();
  const rawLocale = useLocale();
  const activeLocale = normalizeLocale(rawLocale);
  const t = useTranslations("Nav");
  const [isPending, startTransition] = useTransition();

  const switchLocale = (nextLocale: Locale) => {
    if (nextLocale === activeLocale || isPending) return;
    startTransition(async () => {
      try {
        await fetch("/api/locale", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ locale: nextLocale }),
        });
        router.refresh();
      } catch (err) {
        console.error("Failed to switch locale:", err);
      }
    });
  };

  return (
    <div
      role="group"
      aria-label={t("language")}
      className={cn(
        "inline-flex items-center rounded-full border border-border/70 bg-background/70 p-0.5 backdrop-blur-md",
        className
      )}
    >
      {(["id", "en"] as const).map((loc) => {
        const isActive = activeLocale === loc;
        return (
          <button
            key={loc}
            type="button"
            disabled={isPending}
            onClick={() => switchLocale(loc)}
            aria-pressed={isActive}
            className={cn(
              "px-2.5 py-1 text-xs font-medium uppercase tracking-wider rounded-full transition-colors",
              isActive
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {loc.toUpperCase()}
          </button>
        );
      })}
    </div>
  );
}
