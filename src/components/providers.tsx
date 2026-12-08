"use client";

import React from "react";
import { PortfolioProvider } from "@/contexts/portfolio-context";
import type { RawPortfolioData } from "@/types/portfolio";
import MotionPreferences from "./motion-preferences";
import Preloader from "./preloader";
import { ThemeProvider } from "./theme-provider";
import { Toaster } from "./ui/toaster";
import { TooltipProvider } from "./ui/tooltip";

export const Providers = ({
  rawData,
  children,
}: {
  rawData: RawPortfolioData;
  children: React.ReactNode;
}) => {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      disableTransitionOnChange
    >
      <MotionPreferences>
        <PortfolioProvider rawData={rawData}>
          <Preloader>
            <TooltipProvider>{children}</TooltipProvider>
            <Toaster />
          </Preloader>
        </PortfolioProvider>
      </MotionPreferences>
    </ThemeProvider>
  );
};
