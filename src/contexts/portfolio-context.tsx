"use client";

import React, { createContext, useContext, useMemo } from "react";
import { useLocale } from "next-intl";
import { localizePortfolioData, normalizeLocale } from "@/lib/i18n-utils";
import type { LocalizedPortfolioData, RawPortfolioData } from "@/types/portfolio";

interface PortfolioContextValue {
  raw: RawPortfolioData;
  localized: LocalizedPortfolioData;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({
  rawData,
  children,
}: {
  rawData: RawPortfolioData;
  children: React.ReactNode;
}) {
  const rawLocale = useLocale();
  const locale = normalizeLocale(rawLocale);

  const value = useMemo<PortfolioContextValue>(
    () => ({
      raw: rawData,
      localized: localizePortfolioData(rawData, locale),
    }),
    [rawData, locale]
  );

  return (
    <PortfolioContext.Provider value={value}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio(): LocalizedPortfolioData {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error("usePortfolio must be used within a PortfolioProvider");
  }
  return ctx.localized;
}

export function useRawPortfolio(): RawPortfolioData {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error("useRawPortfolio must be used within a PortfolioProvider");
  }
  return ctx.raw;
}
